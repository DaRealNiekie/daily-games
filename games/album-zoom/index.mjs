import {readFileSync} from 'node:fs';
import {game,clueTurn} from '../../lib/rules.mjs';

const additionalCovers=JSON.parse(readFileSync(new URL('./covers.json',import.meta.url),'utf8'));
export const covers=[
  {id:'cover-1',file:'cover-1.jpg',mime:'image/jpeg',title:'The Beatles',artist:'The Beatles',year:1968,aliases:['White Album','The White Album'],source:'https://commons.wikimedia.org/wiki/File:The_Beatles_album_cover.jpg'},
  {id:'cover-2',file:'cover-2.png',mime:'image/png',title:'Back in Black',artist:'AC/DC',year:1980,aliases:[],source:'https://commons.wikimedia.org/wiki/File:ACDC_Back_in_Black.png'},
  {id:'cover-3',file:'cover-3.png',mime:'image/png',title:'The Metallica Blacklist',artist:'Various artists',year:2021,aliases:['Metallica Blacklist'],source:'https://commons.wikimedia.org/wiki/File:Various_artists_-_The_Metallica_Blacklist_cover.png'},
  {id:'cover-4',file:'cover-4.svg',mime:'image/svg+xml',title:'Beyoncé',artist:'Beyoncé',year:2013,aliases:['Beyonce'],source:'https://commons.wikimedia.org/wiki/File:Beyonc%C3%A9_-_Beyonc%C3%A9.svg'},
  ...additionalCovers
].map(cover=>({...cover,content:2}));
export const coverPuzzles=covers.filter(cover=>!cover.photoClue);
export const linkinPark=covers.filter(cover=>cover.pack==='linkin-park');
const releases=JSON.parse(readFileSync(new URL('./releases.json',import.meta.url),'utf8'));
const editions={'÷':['Divide'],'×':['Multiply'],"(What's the Story) Morning Glory?":['Morning Glory'],'Viva la Vida or Death and All His Friends':['Viva la Vida']};
export const trackClues=releases.map(([title,artist,year,first,second])=>({
  content:2,title,artist,year,aliases:editions[title]??[],clues:[
    'First released in '+year,'Includes '+first,'Also includes '+second,'Performed by '+artist,
    title.length<3?'The title is a single symbol or a short number.':'The title starts with '+title.slice(0,3)+'…'
  ]
}));
const label=cover=>cover.title+' — '+cover.artist;
// Each saved puzzle keeps its answer and scoring. Refresh the display for replaced artwork.
function artworkFor(puzzle){
  return linkinPark.find(cover=>cover.id===puzzle.id)??puzzle;
}
export function albumReveal(puzzle){
  const cover=artworkFor(puzzle);
  if(!cover.file)return;
  return {image:'/media/album-zoom/'+cover.id+(cover.revealFile?'/reveal':''),
    source:cover.source,title:cover.title,credit:cover.credit,licenseName:cover.licenseName,
    license:cover.license,cropped:cover.cropped,photoClue:cover.photoClue};
}
export default game('Album Zoom','Music','Identify albums from cropped cover art.','',coverPuzzles,
  (p,s)=>{
    const cover=artworkFor(p);
    return {type:'clue',prompt:cover.photoClue?'Which album fits this photo?':cover.file?'Crop '+(s.stage+1)+' of 5':'Which album has these tracks?',
      photoClue:cover.photoClue,cover:cover.file?'/media/album-zoom/'+cover.id+(cover.revealFile?'?art=2':''):undefined,
      clues:cover.lateClue&&s.stage>=3?[cover.lateClue]:cover.clues?.slice(0,s.stage+1),
      options:(cover.file?covers:trackClues).map(label).sort()};
  },
  (p,s,a)=>{
    clueTurn({answers:[p.title,label(p),...p.aliases],reveal:label(p)+' ('+p.year+')'},s,a);
    if(s.done&&p.file)s.artwork=albumReveal(p);
  });
