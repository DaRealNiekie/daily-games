import {game,finish,matches,normalize,shortest,expression,clueTurn,choices,choiceView} from '../../lib/rules.mjs';
const feedback=(log,target)=>log.map(word=>({word,marks:matches(word,target)}));
const words='cold cord card ward warm word worm form farm harm hard hold bold gold sold told calm palm balm ball call fall fail mail main rain rail tail tall wall walk talk take make bake lake late mate made mode mole more core care dare date data fire fare fame tame tape type tube tune tone tore bore bone cone cave cane lane lean leaf loaf loan load road read real seal seat heat meat meet melt belt bent vent vest best pest post most lost cost cast case base bass boss moss miss mist list fist fish dish dash cash wash wish wink sink sing song long lung lunge sung hung hunt hurt hart part park bark dark lark mark mart mars mass pass past fast last lash cash'.split(' ');
const neighbors = word => [...new Set(words)].filter(next=>next!==word && [...next].filter((c,i)=>c!==word[i]).length===1);
export default game("Letter Ladder",'Words & Logic',"Change one letter at a time to reach the target.",'',[['cold','warm'],['ball','rain'],['make','core'],['fire','cold'],['fish','dish'],['park','warm'],['seat','melt'],['song','hunt']],([start,target],s)=>({type:'text',start,target,steps:feedback(s.log,target),prompt:start.toUpperCase()+' → '+target.toUpperCase()+'. Change one letter per move using an English word.',undo:Boolean(s.log.length),options:neighbors(s.log.at(-1)??start)}),([start,target],s,a)=>{
  if (a.kind==='undo') { s.log.pop(); s.ladder={start,target,steps:feedback(s.log,target)}; return; }
  const next=normalize(a.value);
  if (!neighbors(s.log.at(-1)??start).includes(next)) throw Error('That move is unavailable in this puzzle.');
  s.log.push(next);
  s.ladder={start,target,steps:feedback(s.log,target)};
  if (next===target) {
    const solution=shortest(start,target,neighbors);
    finish(s,s.log.length,'An optimal route takes '+(solution.length-1)+' moves · '+solution.join(' → '));
  }
});
