import {game} from '../../lib/rules.mjs';

const segment=(x,width=24,kind='spike',height=27)=>({x,w:width,h:height,kind});
const bank=[
 [segment(310),segment(550,48),segment(835,75,'block',40),segment(1110),segment(1320,38,'pad',7),segment(1430,70),segment(1780,115,'block',54),segment(2120,48),segment(2400),segment(2690,48),segment(2980,78,'block',40),segment(3310,48)],
 [segment(360,48),segment(650),segment(900,90,'block',42),segment(1200,48),segment(1410,38,'pad',7),segment(1510,74),segment(1830),segment(2050,90,'block',48),segment(2350,48),segment(2640,48),segment(2920),segment(3190,72,'block',48),segment(3470,48)],
 [segment(325),segment(565,100,'block',42),segment(860,48),segment(1130,48),segment(1380,85,'block',52),segment(1700),segment(1930,38,'pad',7),segment(2040,68),segment(2320,48),segment(2580,105,'block',45),segment(2880,48),segment(3180),segment(3480,48)]
];
function preparedCourse(puzzle){
  let edge=0,last;
  const obstacles=puzzle.map(value=>{
    const item=typeof value==='number'?segment(value):value;
    const minGap=last?.kind==='pad'?78:190;
    const x=Math.max(item.x,edge+minGap);
    edge=x+item.w;
    last=item;
    return {...item,x};
  });
  return {obstacles,distance:Math.max(typeof puzzle[0]==='number'?2180:3820,edge+260)};
}
export default game('Daily Dash','Arcade','Jump spikes, land on blocks and use launch pads.','',bank,
  p=>({type:'dash',prompt:'Jump the obstacles and reach the finish.',...preparedCourse(p)}),
  (p,s,a)=>{
    const {progress,seconds}=a;
    if(!Number.isFinite(progress)||progress<0||progress>100||!Number.isFinite(seconds)||seconds<=0)throw Error('Invalid run.');
    s.score=Math.max(s.score,progress);
    if(progress===100)s.best=Math.min(s.best??Infinity,seconds);
    s.log.push(progress===100?'Finish · '+seconds.toFixed(2)+' s':progress+'%');
    s.log=s.log.slice(-10);
    if(s.best){s.reveal='Best time: '+s.best.toFixed(2)+' s';s.won=true;}
  });
