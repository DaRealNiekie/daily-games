import {game,finish,matches,normalize,shortest,expression,clueTurn,choices,choiceView} from '../../lib/rules.mjs';
const bank = [
[['Tree','ASH','ELM','FIR','OAK'],['Weather','RAIN','SNOW','SLEET','HAIL'],['Keyboard','SHIFT','TAB','SPACE','ENTER'],['Footwear','BOOT','CLOG','HEEL','PUMP']],
[['Baked goods','BAGEL','SCONE','MUFFIN','ROLL'],['Birds','ROBIN','SWAN','FINCH','CRANE'],['Desk items','PEN','PAPER','RULER','STAPLER'],['Card suits','HEART','SPADE','CLUB','DIAMOND']]
];
export default game('Word Groups','Words & Logic','Find four categories hidden among sixteen words.','', bank,(p,s)=>({type:'group',hintable:!s.hint,prompt:'Select four words. You have ' + (4-(s.errors ?? 0)) + ' mistakes left.',options:p.flatMap(g=>g.slice(1)).filter(w=>!(s.found ?? []).some(i=>p[i].includes(w))).sort()}),(p,s,a)=>{
  if(a.kind==='hint'){
    const group=p.find((_,i)=>!(s.found??[]).includes(i));
    if(group)s.hint='Look for a group about '+group[0].toLowerCase()+'.';
    return;
  }
  const selected = a.value;
  const remaining = p.map((g,i)=>i).filter(i=>!(s.found??[]).includes(i));
  if (!Array.isArray(selected) || new Set(selected).size!==4 || selected.length!==4 || !selected.every(w=>remaining.some(i=>p[i].slice(1).includes(w)))) throw Error('Select four available words.');
  const index = remaining.find(i=>selected.every(w=>p[i].slice(1).includes(w)));
  s.found ??= [];
  if (index !== undefined) { delete s.hint; s.found.push(index); s.log.push(p[index][0] + ' · ' + p[index].slice(1).join(', ')); }
  else { s.errors=(s.errors??0)+1; s.log.push(remaining.some(i=>selected.filter(w=>p[i].slice(1).includes(w)).length===3)?'One word away.':'Incorrect group.'); }
  if (s.found.length===4 || s.errors===4) finish(s,s.found.length,p.map(g=>g[0]+': '+g.slice(1).join(', ')).join(' / '),s.found.length===4);
});
