import {readFileSync} from 'node:fs';
import {game,finish} from '../../lib/rules.mjs';
const tracks=[['Respect',1967],['Dancing Queen',1976],['Billie Jean',1982],['Smells Like Teen Spirit',1991],['Crazy in Love',2003],['Rolling in the Deep',2010],['Blinding Lights',2019]];
const additions=[["Hound Dog (Elvis Presley)",1956],["I Want to Hold Your Hand",1963],["Like a Rolling Stone",1965],["Hey Jude",1968],["Let It Be",1970],["Imagine",1971],["Superstition",1972],["Jolene",1973],["Bohemian Rhapsody",1975],["Stayin’ Alive",1977],["I Will Survive",1978],["Another Brick in the Wall, Part 2",1979],["Back in Black",1980],["Eye of the Tiger",1982],["Take On Me (1985 version)",1985],["Livin’ on a Prayer",1986],["Never Gonna Give You Up",1987],["Like a Prayer",1989],["I Will Always Love You (Whitney Houston)",1992],["Wonderwall",1995],["Wannabe",1996],["My Heart Will Go On",1997],["…Baby One More Time",1998],["All Star",1999],["One More Time",2000],["Lose Yourself",2002],["Toxic",2004],["Hips Don’t Lie",2006],["Viva la Vida",2008],["Bad Romance",2009],["Gangnam Style",2012],["Get Lucky",2013],["Uptown Funk",2014],["Hello (Adele)",2015],["Shape of You",2017],["Old Town Road (Lil Nas X original)",2018],["Levitating",2020],["Drivers License",2021],["As It Was",2022],["Flowers",2023],["Espresso",2024]];
const newTracks=JSON.parse(readFileSync(new URL('./additions.json',import.meta.url),'utf8'))
  .map(([title,year,artist])=>[title+' — '+artist,year]);
const catalogue=[...tracks,...additions,...newTracks].sort((a,b)=>a[1]-b[1]);
const rounds=Array.from({length:Math.ceil(catalogue.length/5)},()=>[]);
for(const [index,track] of catalogue.entries()) rounds[index%rounds.length].push(track);
for(const round of rounds) {
  const years=new Set(round.map(([,year])=>year));
  for(const track of tracks) {
    if(round.length===5) break;
    if(years.has(track[1])) continue;
    round.push(track);
    years.add(track[1]);
  }
}
const bank=rounds.map((round,index)=>{
  const start=index%round.length;
  return [0,3,1,4,2].map(offset=>round[(start+offset)%round.length]);
});
const ordered=(p,s)=>p.slice(0,s.stage+1).sort((a,b)=>a[1]-b[1]);
export default game('Hit Timeline','Music','Put five songs in release order.','',bank,(p,s)=>{
 const placed=ordered(p,s);
 return {type:'timeline',prompt:'Place “'+p[s.stage+1][0]+'” on the timeline.',placed,options:[...placed.map(([t])=>'Before '+t),'At the end']};
},(p,s,a)=>{
 const placed=ordered(p,s);
 const index=[...placed.map(([t])=>'Before '+t),'At the end'].indexOf(a.value);
 if(index<0) throw Error('Choose a position.');
 const song=p[s.stage+1];
 const hit=index===placed.filter(row=>row[1]<song[1]).length;
 s.score+=Number(hit);s.stage++;
 s.log.push((hit?'Correct · ':'Incorrect · ')+song.join(' · '));
 if(s.stage===4) finish(s,s.score,ordered(p,s).map(row=>row.join(' · ')).join(' / '),s.score>0);
});
