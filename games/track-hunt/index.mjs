import {readFileSync} from 'node:fs';
import {game,finish,clueTurn} from '../../lib/rules.mjs';

export const catalogue=JSON.parse(readFileSync(new URL('./catalogue.json',import.meta.url),'utf8'));
const label=track=>track.title+' \u2014 '+track.artist;
const current=(p,s)=>p.tracks[s.song??0];
const bank=catalogue.map(track=>({content:2,tracks:[track],options:catalogue.map(label).sort()}));

export function dailyFive(p){
  const start=catalogue.findIndex(track=>track.youtube===p.tracks[0].youtube);
  const tracks=Array.from({length:Math.min(5,catalogue.length)},(_,i)=>catalogue[(start+i)%catalogue.length]);
  return {...p,tracks};
}

export default game('Track Hunt','Music','Guess a famous song from five clues, then watch the music video.','\u2582\u2585\u2587\u2583\u2586',bank,
  (p,s)=>({type:'clue',prompt:'Which song is this?',clues:current(p,s).clues.slice(0,s.stage+1),options:p.options}),
  (p,s,a)=>{
    const track=current(p,s);
    clueTurn({answers:[track.title,label(track)],reveal:label(track)},s,a);
    if(!s.done) return;
    s.credits??=[];
    s.credits.push({
      title:track.title,artist:track.artist,youtube:track.youtube,correct:s.won,
      musicbrainz:track.recording?'https://musicbrainz.org/recording/'+track.recording:undefined
    });
    s.log.pop();
    if(p.tracks.length===1) return;
    s.total=(s.total??0)+s.score;
    s.song=(s.song??0)+1;
    s.log.push((s.won?'Correct · ':'Answer · ')+s.reveal);
    if(s.song<p.tracks.length){
      s.stage=0;s.done=false;s.score=s.total;
      delete s.reveal;delete s.won;
    } else finish(s,s.total,'Daily 5 complete \u00b7 '+s.total+' / '+(p.tracks.length*500),s.total>0);
  });
