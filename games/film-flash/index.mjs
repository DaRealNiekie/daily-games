import {game,finish,normalize} from '../../lib/rules.mjs';
import {readFileSync} from 'node:fs';

const films=JSON.parse(readFileSync(new URL('./trailers.json',import.meta.url),'utf8'));
export const trailerIds=new Set(films.map(film=>film.asset));
const durations=[.5,2,5,10];
const videos=films.flatMap(film=>Array.from({length:film.lastStart-9},(_,i)=>({...film,start:i+10})));
const clean=value=>normalize(value).replace(/[.’']/g,'');
export default game('Film Flash','Trivia & Discovery','Guess the movie from four increasingly long trailer clips.','',videos,
  (p,s)=>{
    const duration=durations[s.stage];
    return {type:'clue',prompt:'Which film is this?',clip:{url:'/media/film-flash/'+p.asset,start:p.start,duration},attempt:s.stage+1,total:durations.length};
  },
  (p,s,a)=>{
    const guess=clean(a.value);
    const skip=a.kind==='skip';
    if(!guess&&!skip)throw Error('Enter a film title or choose Skip.');
    const correct=!skip&&[p.title,...p.aliases].map(clean).includes(guess);
    s.log.push(correct?'Correct!':skip?'Clip skipped.':String(a.value).slice(0,100)+' · Incorrect');
    if(correct||s.stage===durations.length-1){
      s.sources=[{label:'Original trailer source and reuse information',url:p.source}];
      finish(s,correct?(durations.length-s.stage)*100:0,p.title+' ('+p.year+')',correct);
    }else s.stage++;
  });
