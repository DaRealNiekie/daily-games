import {game,finish,expression} from '../../lib/rules.mjs';

const puzzles=[[[2,3,5,7,10,25],327],[[1,4,6,8,9,25],209],[[2,4,6,7,10,50],346]];
export default game('Number Rush','Words & Logic','Use any of the number tiles to reach the target.','',puzzles,
  ([tiles,target],state)=>({type:'text',prompt:'Reach '+target+'.',tiles:state.calculation?.remaining??tiles,target,near:true,carry:state.calculation?.value}),
  ([tiles,target],state,action)=>{
    if(action.kind==='reset-calculation'){
      delete state.calculation;
      return;
    }
    const input=String(action.value??'').trim().replaceAll('−','-');
    const previous=state.calculation;
    let inputExpression=input;
    let available=tiles;
    if(previous){
      const prefix=String(previous.value);
      if(/^[-+*/]/.test(input))inputExpression=prefix+input;
      if(inputExpression!==prefix&&!new RegExp('^'+prefix+'\\s*[-+*/]').test(inputExpression)){
        throw Error('Continue from '+prefix+' or choose Start over.');
      }
      available=[previous.value,...previous.remaining];
    }
    const {value,remaining}=expression(inputExpression,available,true);
    state.calculation={value,remaining};
    state.log.push(inputExpression+' = '+value);
    if(value===target||action.kind==='near'){
      finish(state,Math.abs(target-value),'Target '+target+' · Your result '+value+' · Distance '+Math.abs(target-value),value===target);
    }
  });
