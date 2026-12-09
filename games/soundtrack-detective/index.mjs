import {game,choices,choiceView} from '../../lib/rules.mjs';

const questions=[
  {prompt:'Which film soundtrack features “My Heart Will Go On” by Céline Dion?',options:['Pearl Harbor','Titanic','The Bodyguard','Armageddon'],correct:1,hint:'The film was directed by James Cameron.',explanation:'The song won the Academy Award for Original Song.',source:'https://www.oscars.org/oscars/ceremonies/1998'},
  {prompt:'Which film used “Eye of the Tiger” by Survivor?',options:['Rocky III','Rocky IV','The Karate Kid','Rocky Balboa'],correct:0,hint:'Clubber Lang is one of the lead character’s opponents.',explanation:'The film opens with the song.',youtube:'btPJPFnesV4',title:'Eye of the Tiger',artist:'Survivor'},
  {prompt:'Which animated film starts with “All Star” by Smash Mouth?',options:['Madagascar','Monsters, Inc.','Shrek','Over the Hedge'],correct:2,hint:'Its main character lives in a swamp.',explanation:'The song plays during the opening montage.',youtube:'L_jWHffIx5E',title:'All Star',artist:'Smash Mouth'},
  {prompt:'Which animated film introduced “Let It Go”, performed by Idina Menzel?',options:['Tangled','Frozen II','Moana','Frozen'],correct:3,hint:'The performer voices a queen with ice powers.',explanation:'The song won the Academy Award for Original Song.',source:'https://www.oscars.org/oscars/ceremonies/2014'},
  {prompt:'Which 1984 film features the Ray Parker Jr. song with the question “Who you gonna call?”?',options:['Back to the Future','Ghostbusters','Gremlins','Beetlejuice'],correct:1,hint:'The heroes operate out of a New York firehouse.',explanation:'Ray Parker Jr. wrote and performed the title song.',youtube:'Fe93CLbHjxQ',title:'Ghostbusters',artist:'Ray Parker Jr.'}
];
questions.push(
  {prompt:'Which film soundtrack features “Lose Yourself” by Eminem?',options:['8 Mile','8 Seconds','Notorious','Straight Outta Compton'],correct:0,hint:'Eminem plays a rapper called B-Rabbit.',explanation:'It won the Academy Award for Original Song.',source:'https://www.oscars.org/oscars/ceremonies/2003'},
  {prompt:'Which film features the song “Remember Me”?',options:['Soul','Encanto','Coco','Inside Out'],correct:2,hint:'The story takes place on Día de Muertos.',explanation:'It won the Academy Award for Original Song.',source:'https://www.oscars.org/oscars/ceremonies/2018'},
  {prompt:'Which James Bond film features Adele’s Oscar-winning Bond song?',options:['Casino Royale','Spectre','Skyfall','No Time to Die'],correct:2,hint:'The film was directed by Sam Mendes and released in 2012.',explanation:'Adele and Paul Epworth won for the title song.',source:'https://www.oscars.org/oscars/ceremonies/2013'},
  {prompt:'Which film features “Shallow” performed by Lady Gaga and Bradley Cooper?',options:['A Star Is Born','La La Land','Moulin Rouge!','The Greatest Showman'],correct:0,hint:'The 2018 film is a remake.',explanation:'It won the Academy Award for Original Song.',source:'https://www.oscars.org/oscars/ceremonies/2019'}
);
const bank=questions.map((_,i)=>({content:2,questions:Array.from({length:5},(_,step)=>questions[(i+step*2)%questions.length])}));
export default game('Soundtrack Detective','Music','Match real soundtrack songs with the films that use them.','',bank,
  (p,s)=>({...choiceView(p.questions,s),total:p.questions.length,feedback:s.log.at(-1),bonus:'2 pts without hint · 1 pt with hint'}),
  (p,s,a)=>{
    const question=p.questions[s.stage];
    const stage=s.stage;
    choices(p.questions,s,a);
    if(s.stage===stage) return;
    if(question.youtube){
      s.credits??=[];
      s.credits.push({title:question.title,artist:question.artist,youtube:question.youtube});
    }
    if(question.source){
      s.sources??=[];
      s.sources.push({label:question.options[question.correct]+' · Academy Awards',url:question.source});
    }
  });
