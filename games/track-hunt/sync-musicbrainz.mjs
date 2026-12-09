import {readFile,writeFile,rename} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';

const file=new URL('./catalogue.json',import.meta.url);
const catalogue=JSON.parse(await readFile(file,'utf8'));
const quote=value=>'"'+value.replace(/[\\"]/g,character=>'\\'+character)+'"';
const normal=value=>value.normalize('NFKC').toLowerCase().trim();
let updated=0;
for(const track of catalogue){
  if(track.recording) continue;
  if(updated) await delay(1100);
  const url=new URL('https://musicbrainz.org/ws/2/recording');
  url.searchParams.set('fmt','json');
  url.searchParams.set('query','recording:'+quote(track.title)+' AND artist:'+quote(track.artist));
  let response;
  for(const wait of [0,1500,3000]){
    if(wait) await delay(wait);
    response=await fetch(url,{
      headers:{'User-Agent':'DailyArcade/1.0 (metadata for the local Daily Arcade music quiz)','Accept':'application/json'},
      signal:AbortSignal.timeout(10000)
    });
    if(response.ok||![429,502,503,504].includes(response.status)) break;
  }
  if(!response.ok) throw Error('MusicBrainz HTTP '+response.status+' for '+track.title);
  const result=await response.json();
  const matches=result.recordings?.filter(recording=>normal(recording.title)===normal(track.title) &&
    recording['artist-credit']?.some(credit=>normal(credit.name)===normal(track.artist)));
  if(matches?.length===1) {track.recording=matches[0].id;updated++;}
  else {
    console.log('Review the exact recording manually for '+track.title+' ('+(matches?.length??0)+' matches).');
    await delay(1100);
  }
}
if(updated){
  const temporary=new URL('./catalogue.json.tmp',import.meta.url);
  await writeFile(temporary,JSON.stringify(catalogue,null,2)+'\n');
  await rename(temporary,file);
}
console.log('Added '+updated+' MusicBrainz recording IDs.');
