import {readFile,writeFile,rename} from 'node:fs/promises';
import {createInterface} from 'node:readline/promises';
import {videoId} from './youtube.mjs';

const file=new URL('./catalogue.json',import.meta.url);
const input=createInterface({input:process.stdin,output:process.stdout});
async function ask(label){
  const value=(await input.question(label)).trim();
  if(!value) throw Error('A value is required.');
  return value;
}
try{
  const youtube=videoId(process.argv[2]??await ask('YouTube video URL: '));
  const title=await ask('Song title: ');
  const artist=await ask('Artist: ');
  const clues=[];
  for(let stage=1;stage<=5;stage++) clues.push(await ask('Clue '+stage+' of 5: '));
  const catalogue=JSON.parse(await readFile(file,'utf8'));
  if(catalogue.some(track=>track.youtube===youtube ||
    [track.title,track.artist].join(' / ').toLowerCase()===[title,artist].join(' / ').toLowerCase())){
    throw Error('This video or recording is already in the catalogue.');
  }
  catalogue.push({title,artist,youtube,clues});
  const temporary=new URL('./catalogue.json.tmp',import.meta.url);
  await writeFile(temporary,JSON.stringify(catalogue,null,2)+'\n');
  await rename(temporary,file);
  console.log('Added '+title+' by '+artist+'. Restart Daily Arcade to load the updated catalogue.');
}catch(error){
  console.error(error.message);
  process.exitCode=1;
}finally{input.close();}
