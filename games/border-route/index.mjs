import {readFileSync} from 'node:fs';
import {game,finish,normalize,shortest} from '../../lib/rules.mjs';

export const world=JSON.parse(readFileSync(new URL('./world.json',import.meta.url),'utf8'));
const countries=world.objects.countries.geometries;
const countryLabels={
  'W. Sahara':'Western Sahara',
  'Dem. Rep. Congo':'Democratic Republic of the Congo',
  'Dominican Rep.':'Dominican Republic',
  'Falkland Is.':'Falkland Islands',
  'Fr. S. Antarctic Lands':'French Southern and Antarctic Lands',
  'Central African Rep.':'Central African Republic',
  'Eq. Guinea':'Equatorial Guinea',
  'Solomon Is.':'Solomon Islands',
  'N. Cyprus':'Northern Cyprus',
  'Bosnia and Herz.':'Bosnia and Herzegovina',
  'S. Sudan':'South Sudan',
  'United States of America':'United States'
};
const names=countries.map(country=>countryLabels[country.properties.name]??country.properties.name);
const keys=countries.map(country=>normalize(country.properties.name==='United States of America'?'United States':country.properties.name));
const inputNames=new Map(keys.flatMap((key,i)=>[[key,key],[normalize(names[i]),key]]));
for(const [alias,key] of [
  ['republic of the congo','congo'],['republic of congo','congo'],['congo-brazzaville','congo'],
  ['democratic republic of congo','dem. rep. congo'],['dr congo','dem. rep. congo'],['drc','dem. rep. congo'],
  ['congo-kinshasa','dem. rep. congo'],['united states of america','united states']
])inputNames.set(alias,key);
const graph=new Map(keys.map(key=>[key,new Set()]));
const owners=new Map();
for(const [index,country] of countries.entries()){
  for(const arc of country.arcs.flat(2)){
    const id=arc<0?~arc:arc;
    if(!owners.has(id)) owners.set(id,new Set());
    owners.get(id).add(keys[index]);
  }
}
for(const shared of owners.values()){
  for(const country of shared) for(const neighbor of shared){
    if(country!==neighbor) graph.get(country).add(neighbor);
  }
}
const neighbors=key=>[...(graph.get(key)??[])];
const name=key=>names[keys.indexOf(key)]??key;
const pairs=[['netherlands','italy'],['portugal','poland'],['spain','austria'],['canada','mexico'],['argentina','colombia'],['norway','greece'],['thailand','china'],['egypt','south africa'],['kenya','senegal'],['mongolia','india'],['germany','portugal'],['brazil','peru']].filter(([a,b])=>shortest(a,b,neighbors).length>2);
export const borderLevels={
  easy:[['portugal','poland'],['norway','greece'],['thailand','pakistan'],['ecuador','argentina'],['egypt','nigeria'],['spain','poland']],
  normal:[['kenya','senegal'],['netherlands','greece'],['sweden','italy'],['portugal','vietnam'],['senegal','south africa'],['morocco','mozambique'],['guatemala','uruguay']],
  hard:[['norway','south africa'],['portugal','south africa'],['norway','mozambique'],['finland','south africa'],['vietnam','senegal'],['malaysia','morocco'],['canada','argentina']]
};
const levelRanges={easy:[2,3],normal:[5,6],hard:[9,Infinity]};
function difficultyLabel(variant,shortestLength){
  const range=levelRanges[variant];
  if(!range)return;
  const [min,max]=range;
  const intermediate=shortestLength-2;
  const caption=intermediate<min||intermediate>max?String(intermediate):max===Infinity?min+'+':min+'–'+max;
  return variant[0].toUpperCase()+variant.slice(1)+' · '+caption+' intermediate '+(caption==='1'?'country':'countries');
}
function route(p,s){
  return [p[0],...s.log];
}
function moveStatus(previous,target,next){
  const before=shortest(previous,target,neighbors).length;
  const after=shortest(next,target,neighbors).length;
  return after>0&&after<before?'exact':'present';
}
export default game('Border Route','Trivia & Discovery','Cross land borders on a world map.','',pairs,(p,s)=>{
  const path=route(p,s);
  const last=path.at(-1);
  const direct=graph.get(p[0])?.has(p[1]);
  return {type:'border',direct,difficulty:difficultyLabel(s.variant,shortest(p[0],p[1],neighbors).length),prompt:name(p[0])+' → '+name(p[1]),start:name(p[0]),target:name(p[1]),path:path.map(name),options:neighbors(last),
    countries:names,countryLabels,pin:s.pin,undo:path.length>1,states:path.slice(1).map((key,i)=>({name:name(key),mark:moveStatus(path[i],p[1],key)}))};
},(p,s,a)=>{
  const path=route(p,s);
  if(a.kind==='undo'){
    s.log.pop();delete s.pin;return;
  }
  const key=inputNames.get(normalize(a.value));
  if(!graph.has(key)) throw Error('Enter the name of a country on the map.');
  if(!graph.get(path.at(-1)).has(key)){
    s.pin={name:name(key),mark:'absent',message:name(key)+' has no land border with '+name(path.at(-1))+'.'};
    return;
  }
  s.log.push(key);
  const mark=moveStatus(path.at(-1),p[1],key);
  s.pin={name:name(key),mark,message:mark==='exact'?'Valid crossing. Closer to your destination.':'Valid crossing. This step is a detour.'};
  if(key===p[1]||graph.get(key).has(p[1])){
    if(key!==p[1])s.log.push(p[1]);
    const optimal=shortest(p[0],p[1],neighbors);
    finish(s,100,'You reached '+name(p[1])+' with '+(s.log.length-1)+' intermediate '+(s.log.length===2?'country':'countries')+' and earned 100 points. A shortest route uses '+(optimal.length-2)+' intermediate '+(optimal.length===3?'country':'countries')+' · '+optimal.map(name).join(' → '));
  }
});
