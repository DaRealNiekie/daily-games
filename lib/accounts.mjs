import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const sessionLifetime = 30 * 24 * 60 * 60;
const sessionToken = req => req.headers.cookie?.match(/(?:^|;\s*)arcade_session=([\da-f]{64})(?:;|$)/)?.[1];
const digest = value => createHash('sha256').update(value).digest('hex');
const usernameKey = value => typeof value === 'string' ? value.trim().toLowerCase() : '';

function sessionCookie(req, res, token, age) {
  const secure = req.socket.encrypted || process.env.ARCADE_SECURE_COOKIES === '1' ? '; Secure' : '';
  const cookie = 'arcade_session=' + token + '; Path=/; Max-Age=' + age + '; HttpOnly; SameSite=Lax' + secure;
  const previous = res.getHeader('Set-Cookie');
  res.setHeader('Set-Cookie', previous ? [...[previous].flat(), cookie] : cookie);
}

export function createAccounts(db, games) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY, username TEXT NOT NULL, username_key TEXT NOT NULL UNIQUE,
      salt TEXT NOT NULL, password_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS account_sessions (
      token_hash TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id), expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS account_avatars (
      account TEXT PRIMARY KEY REFERENCES accounts(id), slot INTEGER NOT NULL CHECK(slot BETWEEN 1 AND 10)
    );
    CREATE TABLE IF NOT EXISTS friendships (
      lower_id TEXT NOT NULL REFERENCES accounts(id), upper_id TEXT NOT NULL REFERENCES accounts(id),
      requested_by TEXT NOT NULL REFERENCES accounts(id), accepted INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY(lower_id, upper_id)
    );
  `);
  const byName = db.prepare('SELECT * FROM accounts WHERE username_key=?');
  const knownSession = db.prepare(`
    SELECT accounts.id, accounts.username, COALESCE(account_avatars.slot,1) AS avatar FROM account_sessions
    JOIN accounts ON accounts.id=account_sessions.account
    LEFT JOIN account_avatars ON account_avatars.account=accounts.id
    WHERE token_hash=? AND expires>?
  `);
  const deleteSession = db.prepare('DELETE FROM account_sessions WHERE token_hash=?');
  const addSession = db.prepare('INSERT INTO account_sessions VALUES(?,?,?)');
  const expiredSessions = db.prepare('DELETE FROM account_sessions WHERE expires<=?');
  const byPair = db.prepare('SELECT * FROM friendships WHERE lower_id=? AND upper_id=?');
  const contacts = db.prepare(`
    SELECT accounts.id, username, requested_by, accepted, COALESCE(account_avatars.slot,1) AS avatar FROM friendships
    JOIN accounts ON accounts.id=CASE WHEN lower_id=? THEN upper_id ELSE lower_id END
    LEFT JOIN account_avatars ON account_avatars.account=accounts.id
    WHERE lower_id=? OR upper_id=? ORDER BY username_key
  `);
  const results = db.prepare("SELECT game,variant,state FROM runs WHERE player=? AND date=? AND mode='daily'");
  const best = db.prepare(`
    SELECT game,variant,MAX(json_extract(state,'$.score')) AS score FROM runs
    WHERE player=? AND mode='daily' AND (json_extract(state,'$.done') OR json_extract(state,'$.won'))
    GROUP BY game,variant
  `);
  const saveAvatar = db.prepare('INSERT INTO account_avatars VALUES(?,?) ON CONFLICT(account) DO UPDATE SET slot=excluded.slot');
  const moveRuns = db.prepare('UPDATE runs SET player=? WHERE player=?');
  const moveRotation = db.prepare('UPDATE album_rotation SET player=? WHERE player=?');
  const insertAccount = db.prepare('INSERT INTO accounts VALUES(?,?,?,?,?)');
  const addFriend = db.prepare('INSERT INTO friendships(lower_id,upper_id,requested_by) VALUES(?,?,?)');
  const acceptFriend = db.prepare('UPDATE friendships SET accepted=1 WHERE lower_id=? AND upper_id=?');
  const removeFriend = db.prepare('DELETE FROM friendships WHERE lower_id=? AND upper_id=?');
  const attempts = new Map();
  const dummySalt = randomBytes(16).toString('hex');

  function beginSession(req, res, id) {
    const now = Date.now();
    expiredSessions.run(now);
    const old = sessionToken(req);
    if (old) deleteSession.run(digest(old));
    const token = randomBytes(32).toString('hex');
    addSession.run(digest(token), id, now + sessionLifetime * 1000);
    sessionCookie(req, res, token, sessionLifetime);
  }

  function summaries(player, date) {
    return results.all(player, date).flatMap(({game, variant, state}) => {
      const {done, won, score} = JSON.parse(state);
      return done || won ? [{game, title:games.get(game)?.title ?? game, variant, score, won: Boolean(won)}] : [];
    });
  }
  const highScores = player => best.all(player).map(row => ({...row,title:games.get(row.game)?.title ?? row.game}));

  return {
    current(req) {
      const token = sessionToken(req);
      return token ? knownSession.get(digest(token), Date.now()) : undefined;
    },
    async signIn(req, res, body, register, guest) {
      const address = req.socket.remoteAddress;
      const now = Date.now();
      for (const [key, limit] of attempts) if (limit.until <= now) attempts.delete(key);
      const limit = attempts.get(address) ?? {count:0, until:now + 60_000};
      if (limit.count >= 12) throw Error('Too many attempts. Try again in a minute.');
      limit.count++;
      attempts.set(address, limit);
      const {username, password} = body;
      const key = usernameKey(username);
      if (!/^[a-z0-9_]{3,24}$/.test(key) || typeof password !== 'string' || password.length > 128 ||
          password.length < (register ? 8 : 1)) {
        throw Error(register ? 'Use 3–24 letters, numbers or underscores and a password of 8–128 characters.' : 'Invalid username or password.');
      }
      if (!register) {
        const account = byName.get(key);
        const hash = await derive(password, account?.salt ?? dummySalt, 64);
        if (!account || !timingSafeEqual(hash, Buffer.from(account.password_hash, 'hex'))) throw Error('Invalid username or password.');
        beginSession(req, res, account.id);
        return {username:account.username};
      }
      const id = 'account:' + randomUUID();
      const salt = randomBytes(16).toString('hex');
      const hash = await derive(password, salt, 64);
      db.exec('BEGIN IMMEDIATE');
      try {
        if (byName.get(key)) throw Error('That username is already taken.');
        insertAccount.run(id, username.trim(), key, salt, hash.toString('hex'));
        moveRuns.run(id, guest);
        moveRotation.run(id, guest);
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
      beginSession(req, res, id);
      return {username:username.trim()};
    },
    signOut(req, res) {
      const token = sessionToken(req);
      if (token) deleteSession.run(digest(token));
      sessionCookie(req, res, '', 0);
    },
    updateFriend(account, {username, action}) {
      const other = byName.get(usernameKey(username));
      if (!other || other.id === account.id) throw Error('Choose another player by their username.');
      const pair = [account.id, other.id].sort();
      const request = byPair.get(...pair);
      if (action === 'request' && !request) addFriend.run(...pair, account.id);
      else if (action === 'accept' && request && !request.accepted && request.requested_by !== account.id) acceptFriend.run(...pair);
      else if (action === 'remove' && request) removeFriend.run(...pair);
      else throw Error('That friendship action is no longer available.');
    },
    updateAvatar(account, slot) {
      if (!Number.isInteger(slot) || slot < 1 || slot > 10) throw Error('Choose an avatar from 1 to 10.');
      saveAvatar.run(account.id, slot);
    },
    friendProfile(account, username, date) {
      const friend = contacts.all(account.id, account.id, account.id)
        .find(contact => contact.accepted && usernameKey(contact.username) === usernameKey(username));
      if (!friend) return null;
      return {username:friend.username,avatar:friend.avatar,results:summaries(friend.id,date),highScores:highScores(friend.id)};
    },
    social(account, date) {
      const friends = [], incoming = [], outgoing = [];
      for (const contact of contacts.all(account.id, account.id, account.id)) {
        if (contact.accepted) friends.push({
          username:contact.username, avatar:contact.avatar, results:summaries(contact.id,date), highScores:highScores(contact.id)
        });
        else (contact.requested_by === account.id ? outgoing : incoming).push(contact.username);
      }
      return {friends, incoming, outgoing, today:summaries(account.id,date), highScores:highScores(account.id)};
    }
  };
}
