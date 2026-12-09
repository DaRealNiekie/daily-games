export const normalize = value => String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
export function matches(guess, target) {
  const result = Array.from(guess, (letter, i) => letter === target[i] ? 'exact' : 'absent');
  const remaining = Array.from(target).filter((_, i) => result[i] !== 'exact');
  Array.from(guess).forEach((letter, i) => {
    const index = remaining.indexOf(letter);
    if (result[i] === 'absent' && index >= 0) {
      result[i] = 'present';
      remaining.splice(index, 1);
    }
  });
  return result;
}
export function shortest(start, target, neighbors) {
  const queue = [[start]];
  const seen = new Set([start]);
  for (const path of queue) {
    if (path.at(-1) === target) return path;
    for (const next of neighbors(path.at(-1))) {
      if (seen.has(next)) continue;
      seen.add(next);
      queue.push([...path, next]);
    }
  }
  return [];
}
export function expression(source, tiles, details = false) {
  if (typeof source !== 'string' || source.length > 100) throw Error('Enter a calculation.');
  const compact = source.replace(/\s/g, '');
  const tokens = compact.match(/\d+|[-+*/()]/g) ?? [];
  if (!tokens.length || tokens.join('') !== compact) throw Error('Use numbers and arithmetic operators.');
  const remaining = [...tiles];
  let index = 0;
  function atom() {
    const token = tokens[index++];
    if (token === '(') {
      const value = sum();
      if (tokens[index++] !== ')') throw Error('Close every parenthesis.');
      return value;
    }
    const position = remaining.indexOf(Number(token));
    if (position < 0 || !/^\d+$/.test(token)) throw Error('Use each offered tile at most once.');
    return remaining.splice(position, 1)[0];
  }
  function valid(value) {
    if (!Number.isSafeInteger(value) || value <= 0) throw Error('Every intermediate result must be a positive whole number.');
    return value;
  }
  function product() {
    let value = atom();
    while (['*','/'].includes(tokens[index])) value = valid(tokens[index++] === '*' ? value * atom() : value / atom());
    return value;
  }
  function sum() {
    let value = product();
    while (['+','-'].includes(tokens[index])) value = valid(tokens[index++] === '+' ? value + product() : value - product());
    return value;
  }
  const value = sum();
  if (index !== tokens.length) throw Error('Check the calculation.');
  return details ? {value,remaining} : value;
}
export const game = (title, category, description, art, puzzles, setup, turn) => ({title, category, description, art, puzzles, setup, turn});
export const finish = (state, score, reveal, won = true) => Object.assign(state, {done:true, score, reveal, won});
export function clueTurn(p, s, action) {
  const guess = normalize(action.value);
  if (!guess && action.kind !== 'skip') throw Error('Enter a guess or choose Skip.');
  const correct = p.answers.some(answer => normalize(answer) === guess);
  s.log.push(correct ? 'Correct!' : action.kind === 'skip' ? 'Clue skipped.' : String(action.value).slice(0,100) + ' · Incorrect');
  if (correct || s.stage === 4) return finish(s, correct ? 500 - s.stage * 100 : 0, p.reveal, correct);
  s.stage++;
}
export function choices(p, s, action) {
  const item = p[s.stage];
  if (action.kind === 'hint' && item.hint) { s.hint = item.hint; return; }
  const index = item.options.indexOf(action.value);
  if (index < 0) throw Error('Choose an answer.');
  const correct = index === item.correct;
  const wager = Number(action.wager);
  if (s.wager && (!Number.isInteger(wager) || wager < 0 || wager > Math.min(20,s.score))) throw Error('Choose a valid wager.');
  s.score += s.wager ? (correct ? wager : -wager) : correct ? (item.hint && !s.hint ? 2 : 1) : 0;
  s.correct = (s.correct ?? 0) + Number(correct);
  s.log.push((correct ? 'Correct. ' : 'Incorrect. ') + item.options[item.correct] + ' · ' + item.explanation);
  s.hint = '';
  s.stage++;
  if (s.stage === p.length) finish(s,s.score,s.correct + ' / ' + p.length + ' correct',s.correct > 0);
}
export const choiceView = (p,s) => {
  const item = p[s.stage];
  return {type:'choices', prompt:item.prompt, options:item.options, clip:item.clip, hintable:Boolean(item.hint)};
};
