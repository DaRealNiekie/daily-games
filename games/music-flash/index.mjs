import {readFileSync} from 'node:fs';
import {game,clueTurn} from '../../lib/rules.mjs';

const recordings=JSON.parse(readFileSync(new URL('./tracks.json',import.meta.url),'utf8'));
const clipLengths=[0.1,0.5,2,5,10,15];
const tracks=JSON.parse(readFileSync(new URL('./popular-tracks.json',import.meta.url),'utf8'))
  .map(track=>({...track,firstClip:2}));
const label=track=>track.title+' — '+track.artist;
const options=tracks.map(label).sort();
const recordingOptions=recordings.map(label).sort();
export const musicClipIds=new Set(recordings.map(track=>track.id));
const startCount=120-clipLengths.at(-1)+1;

export function withMusicStart(track, seed=Math.floor(Math.random()*startCount)) {
  return {...track,start:seed%startCount};
}

export default game('Music Flash','Music','Guess the track from a half-second audio clip. Each miss unlocks a longer excerpt.','♫',tracks,
  (track,state)=>{
    const clip=(track.firstClip??1)+state.stage;
    const duration=clipLengths[clip-1];
    const media=track.youtube
      ? {clip:{youtube:track.youtube,start:track.start,duration}}
      : {audioClip:{url:'/media/music-flash/'+track.id+'/'+clip,duration}};
    return {
      type:'clue',
      prompt:'Which track is this?',
      options:track.youtube?options:recordingOptions,
      ...media,
      attempt:state.stage+1,
      total:5
    };
  },
  (track,state,action)=>{
    clueTurn({answers:[track.title,label(track),...track.aliases],reveal:label(track)},state,action);
    if(state.done){
      state.sources=track.youtube?[{
        label:'Official music video on YouTube',
        url:'https://www.youtube.com/watch?v='+track.youtube
      }]:[
        {label:'Recording excerpt · '+track.credit,url:track.source},
        {label:track.licenseName,url:track.license}
      ];
    }
  });
