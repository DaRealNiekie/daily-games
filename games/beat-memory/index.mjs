import {game,finish,normalize,clueTurn,choices,choiceView} from '../../lib/rules.mjs';
const bank=[[0,440,880,1540,1760,2420,2860],[0,360,900,1260,1800,2160,2700],[0,500,1250,1500,2250,2750,3250]];
export default game('Beat Memory','Music','Listen, then tap the pattern back.','',bank,(p,s)=>({type:'beat',prompt:'Stage '+(s.stage+1)+' of 5 · Listen, then tap '+(s.stage+3)+' times.',pattern:p.slice(0,s.stage+3)}),(p,s,a)=>{
 const pattern=p.slice(0,s.stage+3);
 if(!Array.isArray(a.value)||a.value.length!==pattern.length||!a.value.every(Number.isFinite)) throw Error('Tap the whole pattern.');
 const errors=pattern.map((v,i)=>Math.abs(a.value[i]-a.value[0]-v));
 const accuracy=Math.round(100*Math.max(0,1-errors.reduce((x,y)=>x+y,0)/errors.length/220));
 s.log.push('Stage '+(s.stage+1)+' · '+accuracy+'% timing accuracy');
 if(errors.some(error=>error>150)||s.stage===4) return finish(s,errors.some(error=>error>150)?s.stage:5,'Accuracy this stage: '+accuracy+'%',!errors.some(error=>error>150));
 s.stage++;
});
