import test from 'node:test';
import assert from 'node:assert/strict';
import word from '../games/word-of-the-day/index.mjs';
import border, {borderLevels} from '../games/border-route/index.mjs';
import {shortest} from '../lib/rules.mjs';
import film from '../games/film-flash/index.mjs';
import code from '../games/code-breaker/index.mjs';

const fresh=()=>({stage:0,log:[],score:0});
test('drive is accepted as an English word guess',()=>{
  const state=fresh();
  word.turn('amber',state,{value:'drive'});
  assert.equal(state.log[0].guess,'drive');
  assert.equal(state.log[0].marks.length,5);
});
test('code feedback distinguishes exact, misplaced and unmatched positions',()=>{
  const state=fresh();
  code.turn('0474',state,{value:'0400'});
  assert.deepEqual(state.log[0],{guess:'0400',marks:['exact','exact','absent','absent']});
});
test('the world graph rejects an ocean crossing and marks shorter and longer land routes',()=>{
  const puzzle=['portugal','poland'];
  const state=fresh();
  border.turn(puzzle,state,{value:'Argentina'});
  assert.equal(border.setup(puzzle,state).pin.mark,'absent');
  assert.equal(state.log.length,0);
  border.turn(puzzle,state,{value:'Spain'});
  assert.equal(border.setup(puzzle,state).pin.mark,'exact');
  border.turn(puzzle,state,{value:'Portugal'});
  assert.equal(border.setup(puzzle,state).pin.mark,'present');
});
test('Film Flash uses the same fixed start for all four clips and never exceeds 1:15',()=>{
  const latest=film.puzzles.reduce((max,p)=>p.start>max.start?p:max);
  assert.equal(latest.start,65);
  assert.ok(film.puzzles.every(p=>p.start>=10&&p.start+10<=75));
  const state=fresh();
  for(const [index,duration] of [.5,2,5,10].entries()){
    const view=film.setup(latest,state);
    assert.deepEqual(view.clip,{url:'/media/film-flash/'+latest.asset,start:65,duration});
    assert.equal(view.attempt,index+1);
    assert.equal(view.clues,undefined);
    assert.deepEqual(new Set(view.options),new Set(film.puzzles.map(puzzle=>puzzle.title)));
    assert.ok(film.puzzles.every(puzzle=>puzzle.year>2000));
    film.turn(latest,state,{kind:'skip'});
  }
  assert.equal(state.done,true);
  assert.equal(state.won,false);
  const win=fresh();
  film.turn(latest,win,{value:latest.title});
  assert.equal(win.won,true);
  assert.equal(win.sources[0].url,latest.source);
  const youtubePuzzle=film.puzzles.find(p=>p.youtube&&p.start===65);
  const youtubeRun=fresh();
  for(const duration of [.5,2,5,10]){
    assert.deepEqual(film.setup(youtubePuzzle,youtubeRun).clip,{youtube:youtubePuzzle.youtube,start:65,duration});
    film.turn(youtubePuzzle,youtubeRun,{kind:'skip'});
  }
  assert.equal(youtubeRun.sources[0].url,youtubePuzzle.source);
});
test('a valid detour can turn green again and earns the same completion points',()=>{
  const puzzle=['portugal','poland'];
  const shortest=fresh();
  for(const name of ['Spain','France','Germany'])border.turn(puzzle,shortest,{value:name});
  const detour=fresh();
  for(const name of ['Spain','Portugal','Spain'])border.turn(puzzle,detour,{value:name});
  assert.equal(border.setup(puzzle,detour).pin.mark,'exact');
  for(const name of ['France','Germany'])border.turn(puzzle,detour,{value:name});
  assert.equal(detour.won,true);
  assert.ok(detour.log.length>shortest.log.length);
  assert.equal(detour.score,100);
  assert.equal(detour.score,shortest.score);
});

test('Border Route difficulty counts only intermediate countries on the shortest route',()=>{
  const sizes={easy:length=>length===2||length===3,normal:length=>length===5||length===6,hard:length=>length>=9};
  for(const [level,puzzles] of Object.entries(borderLevels)){
    assert.ok(puzzles.length>0);
    for(const puzzle of puzzles){
      const path=shortest(puzzle[0],puzzle[1],key=>border.setup([key,puzzle[1]],fresh()).options);
      assert.ok(sizes[level](path.length-2),level+' '+puzzle.join(' → '));
      const state=fresh();
      for(const country of path.slice(1)){
        if(state.done)break;
        border.turn(puzzle,state,{value:country});
      }
      assert.equal(state.won,true);
    }
  }
});

test('Russia and Fiji do not draw long lines across the map seam',async()=>{
  const {world}=await import('../games/border-route/index.mjs');
  const {projectMapPaths}=await import('../public/world-map.js');
  const map=projectMapPaths(world);
  for(const name of ['Russia','Fiji']){
    const shape=map.find(country=>country.name===name).shape;
    for(const ring of shape.matchAll(/M([^Z]+)Z/g)){
      const xs=ring[1].split('L').map(point=>Number(point.split(',')[0]));
      assert.ok(xs.every((x,i)=>Math.abs(x-xs[(i+xs.length-1)%xs.length])<360),name);
    }
  }
});

test('Border Route uses full country names and accepts both Congo names',()=>{
  const puzzle=['gabon','uganda'];
  const state=fresh();
  const suggestions=border.setup(puzzle,state).countries.filter(country=>country.toLowerCase().includes('cong'));
  assert.deepEqual(new Set(suggestions),new Set(['Congo','Democratic Republic of the Congo']));
  assert.ok(border.setup(puzzle,state).countries.includes('Dominican Republic'));
  assert.ok(border.setup(puzzle,state).countries.every(country=>!country.includes('.')));
  border.turn(puzzle,state,{value:'Republic of the Congo'});
  border.turn(puzzle,state,{value:'Democratic Republic of the Congo'});
  assert.equal(state.won,true);
  assert.deepEqual(border.setup(puzzle,state).path,['Gabon','Congo','Democratic Republic of the Congo','Uganda']);
});

test('an existing direct Kenya to Uganda round still finishes',()=>{
  const puzzle=['kenya','uganda'];
  const state={...fresh(),variant:'easy'};
  const view=border.setup(puzzle,state);
  assert.equal(view.direct,true);
  assert.equal(view.difficulty,'Easy · 0 intermediate countries');
  border.turn(puzzle,state,{value:'Uganda'});
  assert.equal(state.won,true);
  assert.equal(state.score,100);
});
