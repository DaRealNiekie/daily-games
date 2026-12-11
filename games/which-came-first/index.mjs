import {readFileSync} from 'node:fs';
import {game,choices,choiceView} from '../../lib/rules.mjs';
const questions=[{"prompt":"Which event happened first?","options":["First iPhone goes on sale","Apollo 11 Moon landing"],"correct":1,"explanation":"2007-06-29 / 1969-07-20"},{"prompt":"Which event happened first?","options":["Minecraft full release","First Nintendo Switch retail launch"],"correct":0,"explanation":"2011-11-18 / 2017-03-03"},{"prompt":"Which event happened first?","options":["World Wide Web made public","The first Toy Story US theatrical release"],"correct":0,"explanation":"1991-08-06 / 1995-11-22"},{"prompt":"Which event happened first?","options":["Apollo 11 Moon landing","First Berlin Marathon"],"correct":0,"explanation":"1969-07-20 / 1974-10-13"},{"prompt":"Which event happened first?","options":["First Nintendo Switch retail launch","Hubble Space Telescope launch"],"correct":1,"explanation":"2017-03-03 / 1990-04-24"},{"prompt":"Which event happened first?","options":["The first Toy Story US theatrical release","Wikipedia launch"],"correct":0,"explanation":"1995-11-22 / 2001-01-15"},{"prompt":"Which event happened first?","options":["First Berlin Marathon","First PlayStation launch in Japan"],"correct":0,"explanation":"1974-10-13 / 1994-12-03"},{"prompt":"Which event happened first?","options":["Hubble Space Telescope launch","First iPhone goes on sale"],"correct":0,"explanation":"1990-04-24 / 2007-06-29"},{"prompt":"Which event happened first?","options":["Wikipedia launch","Minecraft full release"],"correct":0,"explanation":"2001-01-15 / 2011-11-18"},{"prompt":"Which event happened first?","options":["First PlayStation launch in Japan","World Wide Web made public"],"correct":1,"explanation":"1994-12-03 / 1991-08-06"}];
const {groups,rounds}=JSON.parse(readFileSync(new URL('./events.json',import.meta.url),'utf8'));
const bank=rounds.map(round=>round.map(pair=>{
  const [left,right]=pair.map(([group,index])=>groups[group].items[index]);
  return {
    prompt:'Which event happened first?',
    options:[left[0],right[0]],
    correct:left[1]<right[1]?0:1,
    explanation:left[1]+' / '+right[1],
    sources:[...new Set(pair.map(([group])=>group))]
  };
}));
bank.push(questions);
export default game("Which Came First?","Trivia & Discovery","Pick the earlier event in ten comparisons.",'',bank,(p,s)=>({...choiceView(p,s),wager:false,total:p.length}),(p,s,a)=>{
  choices(p,s,a);
  if(s.done){
    const sources=[...new Set(p.flatMap(question=>question.sources??[]))];
    if(sources.length) s.sources=sources.map(index=>({label:groups[index].name,url:groups[index].url}));
  }
});
