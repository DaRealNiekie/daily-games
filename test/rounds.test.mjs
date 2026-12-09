import test from 'node:test';
import assert from 'node:assert/strict';
import {shortest} from '../lib/rules.mjs';

const fresh=()=>({stage:0,log:[],score:0,variant:'standard',started:Date.now()});
const entries=[
  ['track-hunt', (g,p,s)=>g.turn(p,s,{value:p.tracks[0].title})],
  ['album-zoom', (g,p,s)=>g.turn(p,s,{value:p.title})],
  ['film-flash', (g,p,s)=>g.turn(p,s,{value:p.title})],
  ['club-career', (g,p,s)=>g.turn(p,s,{value:p[0]})],
  ['word-of-the-day', (g,p,s)=>g.turn(p,s,{value:p})],
  ['code-breaker', (g,p,s)=>g.turn(p,s,{value:p})],
  ['pokedex-quest', (g,p,s)=>g.turn(p,s,{value:p[0]})],
  ['price-drop', (g,p,s)=>g.turn(p,s,{value:p.price})],
  ['word-groups', (g,p,s)=>{for(const group of p) g.turn(p,s,{value:group.slice(1)});}],
  ['beat-memory', (g,p,s)=>{for(let i=0;i<5;i++) g.turn(p,s,{value:g.setup(p,s).pattern});}],
  ['hit-timeline', (g,p,s)=>{
    for(let i=1;i<5;i++){
      const rank=p.slice(0,i).filter(song=>song[1]<p[i][1]).length;
      g.turn(p,s,{value:g.setup(p,s).options[rank]});
    }
    assert.equal(s.score,4);
  }],
  ...['cover-or-original','soundtrack-detective','trivia-trap','which-came-first'].map(id=>[id,(g,p,s)=>{
    const entries=p.questions??p;
    for(const entry of entries) g.turn(p,s,{value:entry.options[entry.correct],wager:20});
    assert.equal(s.correct,entries.length);
  }]),
  ...['letter-ladder','border-route'].map(id=>[id,(g,p,s)=>{
    const route=shortest(p[0],p[1],point=>g.setup(p,{log:[point]}).options);
    assert.ok(route.length>1);
    for(const step of route.slice(1)) g.turn(p,s,{value:step});
  }]),
  ['number-rush', (g,p,s,i)=>g.turn(p,s,{value:['(25+7)*10+5+2','25*8+9','50*7-4'][i]})],
  ['sudoku-sprint', (g,p,s)=>{
    for(const [index,value] of p.six.solution.entries()){
      if(!p.six.clues[index]) g.turn(p,s,{kind:'cell',index,value});
    }
    g.turn(p,s,{kind:'check'});
  }],
  ['daily-dash', (g,p,s)=>{
    g.turn(p,s,{progress:60,seconds:15});
    assert.equal(s.score,60);
    g.turn(p,s,{progress:100,seconds:25});
    g.turn(p,s,{progress:100,seconds:26});
    assert.equal(s.best,25);
  }]
];
for(const [id,play] of entries){
  test(id+' supports a successful run on every starter puzzle',async()=>{
    const game=(await import('../games/'+id+'/index.mjs')).default;
    game.puzzles.forEach((puzzle,index)=>{
      const state=fresh();
      play(game,structuredClone(puzzle),state,index);
      assert.equal(state.won,true);
      if(id!=='daily-dash') assert.equal(state.done,true);
    });
  });
}
