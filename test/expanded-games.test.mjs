import test from 'node:test';
import assert from 'node:assert/strict';
import numberRush from '../games/number-rush/index.mjs';
import dash from '../games/daily-dash/index.mjs';
import {advanceDash} from '../public/dash.js';
import border from '../games/border-route/index.mjs';
import dex from '../games/pokedex-quest/index.mjs';
import track from '../games/track-hunt/index.mjs';

test('Number Rush continues the result with unused tiles and accepts a single tile',()=>{
  const puzzle=[[4,7,10],13],state={log:[]};
  numberRush.turn(puzzle,state,{value:'10+7'});
  assert.equal(numberRush.setup(puzzle,state).carry,17);
  assert.deepEqual(numberRush.setup(puzzle,state).tiles,[4]);
  numberRush.turn(puzzle,state,{value:'-4'});
  assert.equal(state.won,true);
  const second={log:[]};
  numberRush.turn([[4,8],4],second,{value:'4'});
  assert.equal(second.won,true);
});
test('Border Route automatically adds Poland when a valid move reaches Germany',()=>{
  const puzzle=['portugal','poland'],state={log:[]};
  for(const name of ['Spain','France','Germany'])border.turn(puzzle,state,{value:name});
  assert.equal(state.won,true);
  assert.deepEqual(state.log,['spain','france','germany','poland']);
});
test('the Pokémon catalogue covers all species and includes regional forms',()=>{
  assert.ok(dex.puzzles.length>1025);
  const names=new Set(dex.puzzles.map(row=>row[0]));
  for(const name of ['Bulbasaur','Pecharunt','Raichu (Alola)','Wooper (Paldea)'])assert.ok(names.has(name),name);
});
test('Track Hunt preserves the earlier clues when the next clue unlocks',()=>{
  const puzzle=track.puzzles[0],state={stage:0,log:[],score:0};
  track.turn(puzzle,state,{kind:'skip'});
  assert.deepEqual(track.setup(puzzle,state).clues,puzzle.tracks[0].clues.slice(0,2));
});
test('each Daily Dash course is finishable using the same physics as the browser',()=>{
  for(const puzzle of dash.puzzles){
    const view=dash.setup(puzzle,{});
    for(const trigger of [58,65,72]){
      let state={x:0,y:0,vy:0,grounded:true,safe:true};
      let hold=0,previous;
      for(let i=0;i<10000&&state.safe&&state.x<view.distance;i++){
        const next=view.obstacles.find(o=>o.kind!=='pad'&&o.x>=state.x+10);
        if(next&&next!==previous&&next.x-state.x<trigger&&state.grounded){
          previous=next;hold=.25;state.buffer=.14;
        }
        state=advanceDash(state,view.obstacles,hold>0,1/120);
        hold-=1/120;
      }
      assert.ok(state.safe&&state.x>=view.distance,'stopped at '+state.x.toFixed(1)+' with jump lead '+trigger);
    }
  }
});
