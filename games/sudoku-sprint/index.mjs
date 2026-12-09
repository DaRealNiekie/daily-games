import {game,finish,matches,normalize,shortest,expression,clueTurn,choices,choiceView} from '../../lib/rules.mjs';
function board(n,offset=0) {
  const height=n===6?2:3;
  const width=3;
  const solution=Array.from({length:n*n},(_,i)=>(Math.floor(i/n)*width+Math.floor(i/n/height)+i%n+offset)%n+1);
  const clues=solution.map((value,i)=>((i%n + Math.floor(i/n))%3===0?0:value));
  return {n,solution,clues};
}
export default game('Sudoku Sprint','Words & Logic','Fill every row, column and box.','',Array.from({length:6},(_,offset)=>({six:board(6,offset),nine:board(9,offset)})),(p,s)=>{
  const {n,clues}=s.variant==='advanced'?p.nine:p.six;
  return {type:'sudoku',n,clues,prompt:'Fill each row, column and '+(n===6?'2 × 3':'3 × 3')+' box.',values:s.values,notes:s.notes};
},(p,s,a)=>{
  const {n,clues,solution}=s.variant==='advanced'?p.nine:p.six;
  s.values??=[...clues]; s.notes??={}; s.undo??=[];
  if(a.kind==='undo'){const last=s.undo.pop(); if(last){s.values[last.index]=last.value;s.notes[last.index]=last.note;} return;}
  if(a.kind==='cell'||a.kind==='note'){
    const {index,value}=a;
    if(!Number.isInteger(index)||index<0||index>=n*n||clues[index]||!Number.isInteger(value)||value<0||value>n) throw Error('Choose an editable cell and a valid digit.');
    s.undo.push({index,value:s.values[index],note:s.notes[index]??''});
    if(a.kind==='cell'){s.values[index]=value;s.notes[index]='';}
    else {const digits=new Set(s.notes[index]??''); const digit=String(value); if(!value) digits.clear(); else if(digits.has(digit)) digits.delete(digit); else digits.add(digit); s.notes[index]=[...digits].sort().join('');}
    return;
  }
  if(s.values.some((v,i)=>v!==solution[i])) throw Error('Some cells are empty or incorrect.');
  finish(s,Math.floor((Date.now()-s.started)/1000),'Puzzle solved. Score is elapsed seconds.');
});
