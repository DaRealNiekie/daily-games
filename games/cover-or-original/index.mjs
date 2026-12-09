import {game,finish,normalize,clueTurn,choices,choiceView} from '../../lib/rules.mjs';
const questions=[{"prompt":"Which official release of “Hallelujah” came first?","options":["Jeff Buckley","Leonard Cohen"],"correct":1,"explanation":"Leonard Cohen (1984), then Jeff Buckley (1994)."},{"prompt":"Which official release of “I Will Always Love You” came first?","options":["Dolly Parton","Whitney Houston"],"correct":0,"explanation":"Dolly Parton (1974), then Whitney Houston (1992)."},{"prompt":"Which official release of “Tainted Love” came first?","options":["Soft Cell","Gloria Jones"],"correct":1,"explanation":"Gloria Jones (1965), then Soft Cell (1981)."}];
const bank=questions.map((_,i)=>[...questions.slice(i),...questions.slice(0,i)]);
export default game("Cover or Original?","Music","Pick the earliest official release.",'',bank,(p,s)=>({...choiceView(p,s),wager:false,total:p.length}),(p,s,a)=>{
 if(false && !s.wager){s.wager=true;s.score=100;}
 choices(p,s,a);
});
