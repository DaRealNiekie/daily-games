import {readFileSync} from 'node:fs';
import {game,finish,normalize,clueTurn,choices,choiceView} from '../../lib/rules.mjs';
const questions=[{"prompt":"Which planet has the shortest day?","options":["Mars","Jupiter","Earth","Mercury"],"correct":1,"explanation":"Jupiter rotates in roughly ten hours."},{"prompt":"What is the chemical symbol for gold?","options":["Ag","Gd","Au","Go"],"correct":2,"explanation":"Au comes from the Latin aurum."},{"prompt":"Which language is primarily spoken in Brazil?","options":["Spanish","French","Portuguese","Italian"],"correct":2,"explanation":"Portuguese is Brazil’s official language."},{"prompt":"What is the largest organ in the human body?","options":["Skin","Liver","Lung","Heart"],"correct":0,"explanation":"Skin covers and protects the body."},{"prompt":"What type of animal is an axolotl?","options":["Fish","Lizard","Salamander","Turtle"],"correct":2,"explanation":"It is an aquatic salamander."}];
const extra=JSON.parse(readFileSync(new URL('./questions.json',import.meta.url),'utf8'));
for(const [i,[prompt,answer,...wrong]] of extra.entries()){
  const options=[...wrong];
  const correct=(i*3+1)%4;
  options.splice(correct,0,answer);
  questions.push({prompt,options,correct,explanation:'Correct answer: '+answer});
}
const bank=questions.map((_,i)=>Array.from({length:5},(_,step)=>questions[(i+step*7)%questions.length]));
export default game("Trivia Trap Daily","Trivia & Discovery","Wager points on five trivia questions.",'',bank,(p,s)=>({...choiceView(p,s),wager:true,total:p.length}),(p,s,a)=>{
 if(true && !s.wager){s.wager=true;s.score=100;}
 choices(p,s,a);
});
