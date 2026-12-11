import {readFileSync} from 'node:fs';
import {game,finish,normalize} from '../../lib/rules.mjs';

const dex=JSON.parse(readFileSync(new URL('./dex.json',import.meta.url),'utf8'));
const options=dex.map(row=>row[0]).sort();
export const unlimitedPuzzle = row => row[7] ? row : [...row.slice(0,6),'unlimited','close-0.3'];
const arrow=(value,target)=>value<target?'↑ Higher':'↓ Lower';
const stat=(value,target,tolerance,unit='')=>{
  const delta=Number(Math.abs(value-target).toFixed(3));
  return {value:value+unit,mark:delta===0?'exact':delta<=tolerance?'present':'absent',direction:delta===0?'Match':arrow(value,target)+', '+(delta<=tolerance?'close':'far')};
};
export default game('PokéDex Quest','Trivia & Discovery','Compare each guess with the mystery Pokémon.','◓',dex.map(unlimitedPuzzle),p=>({
  type:'text',prompt:p[6]?'Which Pokémon is hidden? Guess as often as you like.':'Which Pokémon is hidden? You have six guesses.',options
}),(p,s,a)=>{
  const g=dex.find(row=>normalize(row[0])===normalize(a.value));
  if(!g) throw Error('Choose a Pokémon or regional form from the list.');
  const split=value=>value.split(' / ');
  const match=split(g[1]).some(type=>split(p[1]).includes(type));
  const types=g[1]===p[1]?'exact':match?'present':'absent';
  s.log.push({guess:g[0],cells:[
    {value:g[1],mark:types,direction:types==='exact'?'Match':match?'partial match':'No match'},
    stat(g[2],p[2],1),
    stat(g[3],p[3],p[7] ? .3 : .1,' m'),
    stat(g[4],p[4],p[7] ? .3 : 2,' kg')
  ]});
  const correct=g[0]===p[0];
  if(correct||(!p[6]&&s.log.length===6)) {
    finish(s,correct?Math.max(1,7-s.log.length):0,p[0]+' · '+p[1]+' · '+p[3]+' m · '+p[4]+' kg',correct);
  }
});
