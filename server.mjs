import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { randomUUID, createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, extname } from 'node:path';
import { dailyFive } from './games/track-hunt/index.mjs';
import { covers, trackClues, linkinPark, albumReveal } from './games/album-zoom/index.mjs';
import { world, borderLevels } from './games/border-route/index.mjs';
import { photos } from './games/price-drop/index.mjs';
import { localTrailerIds, trailerIds } from './games/film-flash/index.mjs';
import { musicClipIds, withMusicStart } from './games/music-flash/index.mjs';
import { unlimitedPuzzle } from './games/pokedex-quest/index.mjs';
import { createAccounts } from './lib/accounts.mjs';
import { serveVideo } from './lib/static-video.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const avatarDirectory = join(root, 'public', 'avatars');
const avatarSlots = Array.from({length:10}, (_, index) => index + 1);
const avatarTypes = {webp:'image/webp', png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg'};
const avatarFile = slot => Object.keys(avatarTypes).map(ext => `avatar-${slot}.${ext}`)
  .find(name => existsSync(join(avatarDirectory,name)));
const availableAvatars = () => avatarSlots.filter(avatarFile);
const games = new Map();
for (const id of readdirSync(join(root, 'games'))) {
  games.set(id, (await import(pathToFileURL(join(root, 'games', id, 'index.mjs')))).default);
}
const dailyDex = games.get('pokedex-quest').puzzles
  .map(puzzle => ({puzzle, order:createHash('sha256').update(puzzle[0]).digest('hex')}))
  .sort((a,b) => a.order.localeCompare(b.order))
  .map(({puzzle}) => puzzle);
mkdirSync(join(root, 'data'), { recursive: true });
const db = new DatabaseSync(process.env.ARCADE_DB ?? join(root, 'data', 'arcade.sqlite'));
db.exec(`
  PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS schedule(game TEXT,date TEXT,puzzle TEXT,rules INTEGER,PRIMARY KEY(game,date));
  CREATE TABLE IF NOT EXISTS runs(id TEXT PRIMARY KEY,player TEXT,game TEXT,date TEXT,mode TEXT,variant TEXT,puzzle TEXT,state TEXT);
  CREATE TABLE IF NOT EXISTS album_rotation(
    player TEXT NOT NULL, variant TEXT NOT NULL, seen TEXT NOT NULL,
    PRIMARY KEY(player,variant)
  );
  CREATE UNIQUE INDEX IF NOT EXISTS official_runs ON runs(player,game,date,variant) WHERE mode='daily';
`);
db.exec(`
  BEGIN;
  DELETE FROM schedule
    WHERE game IN ('track-hunt','album-zoom','soundtrack-detective','price-drop')
    AND COALESCE(json_extract(puzzle,'$.content'),0) <> 2;
  DELETE FROM runs
    WHERE game IN ('track-hunt','album-zoom','soundtrack-detective','price-drop')
    AND COALESCE(json_extract(puzzle,'$.content'),0) <> 2;
  DELETE FROM schedule WHERE game='album-zoom' AND json_extract(puzzle,'$.file') IS NULL;
  UPDATE runs SET variant='tracks' WHERE game='album-zoom' AND variant='standard'
    AND json_extract(puzzle,'$.file') IS NULL AND json_extract(state,'$.done')=1;
  COMMIT;
`);
db.prepare(`
  DELETE FROM schedule WHERE game='film-flash'
    AND NOT EXISTS (SELECT 1 FROM json_each(?) WHERE value=json_extract(schedule.puzzle,'$.asset'))
`).run(JSON.stringify([...trailerIds]));
db.exec(`DELETE FROM schedule WHERE game='music-flash'
  AND (json_extract(puzzle,'$.firstClip') IS NULL OR json_extract(puzzle,'$.youtube') IS NULL)`);
const accounts = createAccounts(db, games);
const getRun = db.prepare('SELECT * FROM runs WHERE id=? AND player=?');
const dailyRun = db.prepare("SELECT * FROM runs WHERE player=? AND game=? AND date=? AND variant=? AND mode='daily'");
const dayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit' });
const today = () => dayFormat.format(new Date());
function ensureCurrentPuzzle(row) {
  if (!['album-zoom', 'film-flash', 'music-flash'].includes(row.game)) return;
  const puzzle = JSON.parse(row.puzzle);
  const oldFilm = row.game === 'film-flash' && !trailerIds.has(puzzle.asset);
  const oldAlbum = row.game === 'album-zoom' && row.variant === 'standard' && !puzzle.file;
  const oldMusicVideo = row.game === 'music-flash' && puzzle.youtube && !puzzle.firstClip;
  if (!oldFilm && !oldAlbum && !oldMusicVideo) return;
  const state = JSON.parse(row.state);
  if (state.done) return;
  row.puzzle = pickPuzzle(games.get(row.game), row.game, row.date, row.mode);
  row.state = JSON.stringify({ ...state, stage: 0, log: [], score: 0 });
  db.prepare('UPDATE runs SET puzzle=?, state=? WHERE id=? AND player=?').run(row.puzzle, row.state, row.id, row.player);
}
function publicRun(row) {
  ensureCurrentPuzzle(row);
  const state = { ...JSON.parse(row.state), mode: row.mode };
  const { done, score, log, reveal, won, stage, hint, credits, sources, ladder } = state;
  const artwork = done && row.game === 'album-zoom' ? albumReveal(JSON.parse(row.puzzle)) : state.artwork;
  const game = games.get(row.game);
  return {
    id: row.id, game: row.game, title: game.title, date: row.date, mode: row.mode, variant: row.variant, done, score, log, reveal, won, stage, hint, credits, artwork, sources, ladder,
    view: done && !["border-route", "letter-ladder"].includes(row.game) ? null : game.setup(JSON.parse(row.puzzle), state)
  };
}
function reply(res, data, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}
async function requestBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 8192) throw Error('Request is too large.');
    chunks.push(chunk);
  }
  const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw Error('Invalid request.');
  return body;
}
function playerId(req, res) {
  const stored = req.headers.cookie?.match(/(?:^|;\s*)arcade=([a-f0-9-]{36})(?:;|$)/)?.[1];
  if (stored) return stored;
  const player = randomUUID();
  res.setHeader('Set-Cookie', 'arcade=' + player + '; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax');
  return player;
}
const albumPuzzles = { tracks: trackClues, 'linkin-park': linkinPark };
const getAlbumRotation = db.prepare('SELECT seen FROM album_rotation WHERE player=? AND variant=?');
const saveAlbumRotation = db.prepare('INSERT INTO album_rotation VALUES(?,?,?) ON CONFLICT(player,variant) DO UPDATE SET seen=excluded.seen');
const insertRun = db.prepare('INSERT INTO runs VALUES(?,?,?,?,?,?,?,?)');
const practiceHistory = db.prepare(`
  SELECT CASE game WHEN 'pokedex-quest' THEN json_extract(puzzle,'$[0]')
    WHEN 'hit-timeline' THEN puzzle
    ELSE json_extract(puzzle,'$[0].options') END AS puzzle_key, MAX(rowid) AS last_seen
  FROM runs WHERE player=? AND game=? AND mode='practice'
  GROUP BY puzzle_key
`);
function nextPracticeRound(player, game, puzzles) {
  const seen = new Map(practiceHistory.all(player, game).map(row => [row.puzzle_key, row.last_seen]));
  const key = puzzle => {
    if (game === 'pokedex-quest') return puzzle[0];
    return JSON.stringify(game === 'hit-timeline' ? puzzle : puzzle[0].options);
  };
  const lastSeen = puzzle => seen.get(key(puzzle)) ?? 0;
  const oldest = Math.min(...puzzles.map(lastSeen));
  const available = puzzles.filter(puzzle => lastSeen(puzzle) === oldest);
  return JSON.stringify(available[Math.floor(Math.random() * available.length)]);
}
function nextAlbum(player, variant, puzzles) {
  const key = puzzle => puzzle.id ?? puzzle.title + ' / ' + puzzle.artist;
  const keys = new Set(puzzles.map(key));
  const rotation = getAlbumRotation.get(player, variant);
  let seen = rotation ? JSON.parse(rotation.seen).filter(entry => keys.has(entry)) : [];
  let available = puzzles.filter(puzzle => !seen.includes(key(puzzle)));
  if (!available.length) {
    const last = seen.at(-1);
    seen = [];
    available = puzzles.length > 1 ? puzzles.filter(puzzle => key(puzzle) !== last) : puzzles;
  }
  const puzzle = available[Math.floor(Math.random() * available.length)];
  saveAlbumRotation.run(player, variant, JSON.stringify([...seen, key(puzzle)]));
  return JSON.stringify(puzzle);
}
function pickPuzzle(game, id, date, mode, variant = 'standard') {
  const hasBorderLevel = id === 'border-route' && Object.hasOwn(borderLevels, variant);
  const puzzles = hasBorderLevel ? borderLevels[variant] : id === 'pokedex-quest' && mode !== 'practice' ? dailyDex : game.puzzles;
  const scheduleId = hasBorderLevel ? id + '/' + variant : id;
  const hash = mode === 'practice' ? null : createHash('sha256').update(scheduleId + date).digest();
  const index = hash ? hash.readUInt32LE() % puzzles.length : Math.floor(Math.random() * puzzles.length);
  const dayIndex = Math.floor(Date.parse(date) / 86400000) % puzzles.length;
  const rotatesDaily = ['album-zoom', 'which-came-first', 'pokedex-quest', 'hit-timeline'].includes(id);
  const selected = puzzles[rotatesDaily && mode !== 'practice' ? (dayIndex + puzzles.length) % puzzles.length : index];
  const puzzle = JSON.stringify(id === 'music-flash' ? withMusicStart(selected, hash?.readUInt32LE(4)) : selected);
  if (mode === 'practice') return puzzle;
  db.prepare('INSERT OR IGNORE INTO schedule VALUES(?,?,?,1)').run(scheduleId, date, puzzle);
  return db.prepare('SELECT puzzle FROM schedule WHERE game=? AND date=?').get(scheduleId, date).puzzle;
}
const publicFiles = new Set(['/', '/style.css', '/app.js', '/media.js', '/dash.js', '/game-guide.js', '/world-map.js', '/beat.js', '/film-player.js']);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
const server = createServer(async (req, res) => {
  const { pathname: path, searchParams } = new URL(req.url, 'http://localhost');
  try {
    if (req.method === 'GET' && publicFiles.has(path)) {
      const file = path === '/' ? 'index.html' : path.slice(1);
      const contents = readFileSync(join(root, 'public', file));
      res.writeHead(200, { 'Content-Type': types[extname(file)], 'X-Content-Type-Options': 'nosniff' });
      res.end(contents); return;
    }
    const trailer = path.match(/^\/media\/film-flash\/([a-z0-9]+)$/);
    if (req.method === 'GET' && trailer && localTrailerIds.has(trailer[1])) {
      serveVideo(req, res, join(root, 'games', 'film-flash', 'trailers', trailer[1] + '.mp4'));
      return;
    }
    const musicClip = path.match(/^\/media\/music-flash\/([a-z0-9]+)\/([1-6])$/);
    if (req.method === 'GET' && musicClip && musicClipIds.has(musicClip[1])) {
      const [, track, stage] = musicClip;
      const audio = readFileSync(join(root, 'games', 'music-flash', 'audio', track, stage + '.wav'));
      res.writeHead(200, { 'Content-Type': 'audio/wav', 'Content-Length': audio.length, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' });
      res.end(audio);
      return;
    }
    if (req.method === 'GET' && path.startsWith('/media/album-zoom/')) {
      const artwork = covers.find(cover => path === '/media/album-zoom/' + cover.id ||
        (cover.revealFile && path === '/media/album-zoom/' + cover.id + '/reveal'));
      if (!artwork) return reply(res, { error: 'Artwork not found.' }, 404);
      const file = path.endsWith('/reveal') ? artwork.revealFile : artwork.file;
      const image = readFileSync(join(root, 'games', 'album-zoom', 'artwork', file));
      res.writeHead(200, { 'Content-Type': artwork.mime, 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox", 'Content-Length': image.length, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' });
      res.end(image); return;
    }
    const photo = path.match(/^\/media\/price-drop\/([a-z0-9]+)$/);
    if (req.method === 'GET' && photo && Object.hasOwn(photos, photo[1])) {
      const image = readFileSync(join(root, 'games', 'price-drop', 'photos', photo[1] + '.jpg'));
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Content-Length': image.length, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' });
      res.end(image); return;
    }
    if (req.method === 'GET' && path === '/media/border-route/world.json') {
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=86400' });
      res.end(JSON.stringify(world)); return;
    }
    const avatar = /^\/avatars\/(10|[1-9])$/.exec(path);
    if (req.method === 'GET' && avatar) {
      const name = avatarFile(avatar[1]);
      if (!name) return reply(res, {error:'Avatar not found.'}, 404);
      res.writeHead(200, {'Content-Type':avatarTypes[name.split('.').at(-1)], 'X-Content-Type-Options':'nosniff'});
      return res.end(readFileSync(join(avatarDirectory,name)));
    }
    if (!path.startsWith('/api/')) return reply(res, { error: 'Page not found.' }, 404);
    const account = accounts.current(req);
    const player = account?.id ?? playerId(req, res);
    if (req.method === 'POST' && ['/api/register', '/api/login', '/api/logout', '/api/friends', '/api/profile/avatar'].includes(path)) {
      if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
        return reply(res, {error:'Send a JSON request.'}, 415);
      }
      const body = await requestBody(req);
      if (path === '/api/register' || path === '/api/login') {
        if (account) return reply(res, {error:'Sign out before switching accounts.'}, 409);
        return reply(res, await accounts.signIn(req, res, body, path === '/api/register', player));
      }
      if (path === '/api/logout') accounts.signOut(req, res);
      else {
        if (!account) return reply(res, {error:'Sign in to update your account.'}, 401);
        if (path === '/api/profile/avatar') accounts.updateAvatar(account, body.slot);
        else accounts.updateFriend(account, body);
      }
      return reply(res, {ok:true});
    }
    if (req.method === 'GET' && path === '/api/friends') {
      const date = today();
      return reply(res, {date, social:account ? accounts.social(account,date) : null, avatars:availableAvatars()});
    }
    if (req.method === 'GET' && path === '/api/friends/profile') {
      if (!account) return reply(res, {error:'Sign in to see friends’ profiles.'}, 401);
      const date = today();
      const friend = accounts.friendProfile(account,searchParams.get('username'),date);
      if (!friend) return reply(res, {error:'Friend profile not found.'}, 404);
      return reply(res, {date, friend, avatars:availableAvatars()});
    }
    if (req.method === 'GET' && path === '/api/catalogue') {
      const date = today();
      const official = db.prepare("SELECT * FROM runs WHERE player=? AND date=? AND mode='daily'").all(player, date);
      return reply(res, {
        date, games: [...games].map(([id, { title, category, description, art }]) => {
          const states = official.filter(row => row.game === id).map(row => JSON.parse(row.state));
          return { id, title, category, description, art, status: states.some(s => s.done || s.won) ? 'Completed' : states.length ? 'Continue' : 'Play' };
        })
      });
    }
    if (req.method === 'GET' && path === '/api/profile') {
      if (!account) return reply(res, {account:null});
      const date = today();
      const pageSize = 8;
      const count = db.prepare(`
        SELECT COUNT(*) AS total FROM runs WHERE player=?
        AND (json_extract(state,'$.done') OR json_extract(state,'$.won'))
      `).get(player).total;
      const pages = Math.max(1, Math.ceil(count / pageSize));
      const requestedPage = Number(searchParams.get('page'));
      const page = Number.isSafeInteger(requestedPage) ? Math.min(pages, Math.max(1, requestedPage)) : 1;
      const completed = db.prepare(`
        SELECT id,game,date,mode,json_extract(state,'$.score') AS score FROM runs WHERE player=?
        AND (json_extract(state,'$.done') OR json_extract(state,'$.won'))
        ORDER BY date DESC,rowid DESC LIMIT ? OFFSET ?
      `).all(player, pageSize, (page - 1) * pageSize);
      const dailyWins = db.prepare(`
        SELECT DISTINCT game,date FROM runs WHERE player=? AND mode='daily' AND json_extract(state,'$.won')
      `).all(player);
      const stats = [...games].map(([id, game]) => {
        const wins = new Set(dailyWins.filter(row => row.game === id).map(row => row.date));
        const latest = new Date(date + 'T00:00:00Z');
        const streakDate = () => latest.toISOString().slice(0, 10);
        if (!wins.has(streakDate())) latest.setUTCDate(latest.getUTCDate() - 1);
        let streak = 0;
        while (wins.has(streakDate())) { streak++; latest.setUTCDate(latest.getUTCDate() - 1); }
        return { title: game.title, streak };
      }).filter(s => s.streak > 0);
      return reply(res, {
        results: completed.map(row => ({...row,title:games.get(row.game)?.title ?? row.game})),
        page, pages, stats, date, account:{username:account.username, avatar:account.avatar}, avatars:availableAvatars()
      });
    }
    if (req.method === 'POST' && path === '/api/runs') {
      const { game: id, mode = 'daily', date = today(), variant = 'standard', previous, repeat = false } = await requestBody(req);
      const game = games.get(id);
      if (!game || !['daily', 'practice', 'archive'].includes(mode)) throw Error('Unknown game or mode.');
      const variants = id === 'track-hunt' ? ['standard', 'five'] : id === 'sudoku-sprint' ? ['standard', 'advanced'] : id === 'album-zoom' && mode === 'practice' ? ['standard', 'tracks', 'linkin-park'] : id === 'border-route' ? ['standard', ...Object.keys(borderLevels)] : ['standard'];
      if (!variants.includes(variant)) throw Error('Unknown game format.');
      if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date || date > today() || (mode === 'daily' && date !== today()) || (mode === 'archive' && date >= today())) throw Error('Select an available date.');
      if (mode === 'daily') {
        const existing = dailyRun.get(player, id, date, variant);
        if (existing) return reply(res, publicRun(existing));
      }
      const run = randomUUID();
      const prior = mode === 'practice' && typeof previous === 'string' ? getRun.get(previous, player) : null;
      if (prior) ensureCurrentPuzzle(prior);
      const savedPuzzle = prior?.game === id && prior.variant === variant ? JSON.parse(prior.puzzle) : null;
      const previousPuzzle = id === 'music-flash' && savedPuzzle?.youtube && !savedPuzzle.firstClip ? null : savedPuzzle;
      const format = p => {
        if (id === 'track-hunt' && variant === 'five') return dailyFive(p);
        if (id === 'pokedex-quest') return unlimitedPuzzle(p);
        return p;
      };
      const state = JSON.stringify({ done: false, score: id === 'trivia-trap' ? 100 : 0, stage: 0, log: [], variant, mode, started: Date.now() });
      if (mode === 'practice' && ['album-zoom', 'which-came-first', 'pokedex-quest', 'hit-timeline'].includes(id)) {
        db.exec('BEGIN IMMEDIATE');
        try {
          const puzzle = previousPuzzle && repeat ? JSON.stringify(previousPuzzle)
            : id === 'album-zoom' ? nextAlbum(player, variant, albumPuzzles[variant] ?? game.puzzles)
            : nextPracticeRound(player, id, game.puzzles);
          insertRun.run(run, player, id, date, mode, variant, puzzle, state);
          db.exec('COMMIT');
        } catch (error) {
          db.exec('ROLLBACK');
          throw error;
        }
        return reply(res, publicRun(getRun.get(run, player)), 201);
      }
      let puzzle;
      if (mode === 'practice') {
        const fingerprint = p => {
          if (id === 'track-hunt') return p.tracks[0].youtube;
          if (id === 'music-flash') return p.youtube ?? p.id;
          return JSON.stringify(p);
        };
        const puzzles = id === 'border-route' && Object.hasOwn(borderLevels, variant) ? borderLevels[variant] : game.puzzles;
        const pool = previousPuzzle ? puzzles.filter(p => fingerprint(p) !== fingerprint(previousPuzzle)) : puzzles;
        const eligible = pool.length ? pool : puzzles;
        const selected = eligible[Math.floor(Math.random() * eligible.length)];
        puzzle = JSON.stringify(previousPuzzle && repeat ? previousPuzzle : id === 'music-flash' ? withMusicStart(selected) : format(selected));
      } else puzzle = JSON.stringify(format(JSON.parse(pickPuzzle(game, id, date, mode, variant))));
      insertRun.run(run, player, id, date, mode, variant, puzzle, state);
      return reply(res, publicRun(getRun.get(run, player)), 201);
    }
    const match = path.match(/^\/api\/runs\/([a-f0-9-]{36})$/);
    if (match && req.method === 'GET') {
      const row = getRun.get(match[1], player);
      return row ? reply(res, publicRun(row)) : reply(res, { error: 'Run not found on this browser.' }, 404);
    }
    if (match && req.method === 'POST') {
      const action = await requestBody(req);
      const row = getRun.get(match[1], player);
      if (!row) return reply(res, { error: 'Run not found on this browser.' }, 404);
      ensureCurrentPuzzle(row);
      const state = { ...JSON.parse(row.state), mode: row.mode };
      if (!state.done) {
        games.get(row.game).turn(JSON.parse(row.puzzle), state, action);
        row.state = JSON.stringify(state);
        db.prepare('UPDATE runs SET state=? WHERE id=? AND player=?').run(row.state, row.id, player);
      }
      return reply(res, publicRun(row));
    }
    return reply(res, { error: 'Page not found.' }, 404);
  } catch (error) {
    if (error.code?.startsWith('ERR_SQLITE') || error instanceof TypeError) {
      console.error(error);
      return reply(res, { error: 'The request could not be processed.' }, error.code ? 500 : 400);
    }
    return reply(res, { error: error.message }, 400);
  }
});
server.listen(Number(process.env.PORT ?? 3000), process.env.ARCADE_HOST ?? '127.0.0.1', () => console.log('Daily Arcade listening on port ' + server.address().port));
