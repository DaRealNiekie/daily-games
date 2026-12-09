import {game,finish,matches,normalize} from '../../lib/rules.mjs';
export default game('Code Breaker','Words & Logic','Crack a four-digit code in eight tries.','',['0474','3821','6211','9046','1453'],()=>({type:'text',prompt:'Enter a four-digit code. Zero may come first and digits can repeat.'}),(answer,s,a)=>{
 const guess=normalize(a.value);
 if(!/^\d{4}$/.test(guess))throw Error('Enter exactly four digits.');
 const marks=matches(guess,answer);
 s.log.push({guess,marks});
 if(guess===answer||s.log.length===8)finish(s,guess===answer?9-s.log.length:0,answer,guess===answer);
});
