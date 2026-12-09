import {readFileSync} from 'node:fs';
import {game,finish,normalize} from '../../lib/rules.mjs';

const dex=JSON.parse(readFileSync(new URL('./dex.json',import.meta.url),'utf8'));
const options=dex.map(row=>row[0]).sort();
const regions=['Kanto','Johto','Hoenn','Sinnoh','Unova','Kalos','Alola','Galar','Paldea'];
const stat=(value,target,tolerance,unit='')=>{
  const delta=Number(Math.abs(value-target).toFixed(3));
  return {value:value+unit,mark:delta===0?'exact':delta<=tolerance?'present':'absent',direction:delta===0?'Match':(value<target?'Higher':'Lower')+', '+(delta<=tolerance?'close':'far')};
};
export default game('PokéDex Quest','Trivia & Discovery','Compare each guess with the mystery Pokémon.','◓',dex,()=>({type:'text',prompt:'Which Pokémon is hidden? You have six guesses.',options}),(p,s,a)=>{
  const g=dex.find(row=>normalize(row[0])===normalize(a.value));
  if(!g) throw Error('Choose a Pokémon or regional form from the list.');
  const targetRegion=p[5]??regions[p[2]-1];
  const split=value=>value.split(' / ');
  const match=split(g[1]).some(type=>split(p[1]).includes(type));
  const types=g[1]===p[1]?'exact':match?'present':'absent';
  s.log.push({guess:g[0],cells:[
    {value:g[1],mark:types,direction:types==='exact'?'Match':match?'partial match':'No match'},
    stat(g[2],p[2],1),
    {value:g[5],mark:g[5]===targetRegion?'exact':Math.abs(g[2]-p[2])<=1?'present':'absent',direction:g[5]===targetRegion?'Match':Math.abs(g[2]-p[2])<=1?'Nearby generation':'Farther away'},
    stat(g[3],p[3],.1,' m'),
    stat(g[4],p[4],2,' kg')
  ]});
  if(g[0]===p[0]||s.log.length===6) finish(s,g[0]===p[0]?7-s.log.length:0,p[0]+' · '+p[1]+' · '+targetRegion+' · '+p[3]+' m · '+p[4]+' kg',g[0]===p[0]);
});
