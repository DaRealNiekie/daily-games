import test from 'node:test';
import assert from 'node:assert/strict';
import {readdir} from 'node:fs/promises';
import {matches,expression} from '../lib/rules.mjs';
import pokemon from '../games/pokedex-quest/index.mjs';
import {videoId} from '../games/track-hunt/youtube.mjs';
import track, {dailyFive} from '../games/track-hunt/index.mjs';
import musicFlash from '../games/music-flash/index.mjs';

const state=()=>({stage:0,log:[],score:0,variant:'standard',started:Date.now()});
test('all twenty-one game modules expose a playable starter view',async()=>{
  const names=await readdir(new URL('../games/',import.meta.url));
  assert.equal(names.length,21);
  for(const name of names){
    const game=(await import('../games/'+name+'/index.mjs')).default;
    for(const puzzle of game.puzzles) assert.ok(game.setup(structuredClone(puzzle),state()).type,name);
  }
});
test('matching does not double count repeated characters',()=>{
  assert.deepEqual(matches('allee','apple'),['exact','present','absent','absent','exact']);
  assert.deepEqual(matches('0004','0474'),['exact','absent','absent','exact']);
});
test('Music Flash unlocks five clips and reveals the track and recording credit at the end',()=>{
  const [puzzle]=musicFlash.puzzles;
  const run=state();
  for(const [stage,duration] of [0.5,2,5,10,15].entries()){
    const view=musicFlash.setup(puzzle,run);
    assert.deepEqual(view.clip,{youtube:puzzle.youtube,start:puzzle.start,duration});
    assert.equal(view.attempt,stage+1);
    assert.equal(run.reveal,undefined);
    musicFlash.turn(puzzle,run,{kind:'skip'});
  }
  assert.equal(run.done,true);
  assert.equal(run.won,false);
  assert.equal(run.sources[0].url,'https://www.youtube.com/watch?v='+puzzle.youtube);
  const correct=state();
  musicFlash.turn(puzzle,correct,{value:puzzle.title});
  assert.equal(correct.won,true);
  assert.equal(correct.score,500);
});
test('number tiles and positive whole-number rules apply to intermediate values',()=>{
  assert.equal(expression('(25+7)*10+5+2',[2,3,5,7,10,25]),327);
  assert.throws(()=>expression('2+2',[2,3]));
  assert.throws(()=>expression('3/2*2',[3,2,2]));
});
test('separate Wooper forms receive partial clues and match by stable label',()=>{
  const run=state();const puzzle=structuredClone(pokemon.puzzles[1]);
  pokemon.turn(puzzle,run,{value:'Wooper (Johto)'});
  assert.equal(run.log[0].cells[0].direction,'partial match');
  assert.equal(run.done,undefined);
  pokemon.turn(puzzle,run,{value:'Wooper (Paldea)'});
  assert.equal(run.won,true);
});
test('Daily 5 rotates through all five tracks using a stored puzzle snapshot',()=>{
  const run={...state(),variant:'five'};
  const puzzle=structuredClone(dailyFive(track.puzzles[2]));
  assert.equal(track.setup(puzzle,run).clues[0],puzzle.tracks[0].clues[0]);
  assert.equal(track.setup(puzzle,run).youtube,undefined);
  for(const entry of puzzle.tracks) track.turn(puzzle,run,{value:entry.title});
  assert.equal(run.credits.length,5);
  assert.equal(run.done,true);
  assert.equal(run.score,2500);
});

test('YouTube import accepts single videos and rejects deceptive hostnames',()=>{
  assert.equal(videoId('https://youtu.be/fJ9rUzIMcZQ?t=10'),'fJ9rUzIMcZQ');
  assert.equal(videoId('https://music.youtube.com/watch?v=fJ9rUzIMcZQ'),'fJ9rUzIMcZQ');
  assert.throws(()=>videoId('https://youtube.com.example.org/watch?v=fJ9rUzIMcZQ'));
  assert.throws(()=>videoId('https://youtube.com/playlist?list=abcdef'));
});
