import {readFileSync} from 'node:fs';
import {game,finish,matches,normalize,shortest,expression,clueTurn,choices,choiceView} from '../../lib/rules.mjs';
const words = 'amber apple beach black blend bloom board brain bread brick bring brown brush chair charm chase clean clear cloud coast crane crate cream dance dream dress drink earth flame flash float floor fresh fruit ghost glass grape grass green heart honey horse hotel house ivory knife lemon light lilac maple match metal money music night noble ocean olive paint paper peach pearl piano pilot place plane plant plate point power press pride queen quiet radio raven river roast round route score sharp sheep shore sight skate sleep slice small smart smile smoke snake solar sound space spare spice sport stage stamp stare steam steel stone storm story sugar sweet table taste teach there tiger toast torch tower trace track train treat trend trust voice water wheat white world worth write yeast zebra arise audio slate snare adieu eerie mamma allee cello hello'.split(' ');
const dictionary=new Set([...words,...readFileSync(new URL('./words.txt',import.meta.url),'utf8').split(/\s+/).filter(word=>/^[a-z]{5}$/.test(word))]);
export default game('Word of the Day','Words & Logic','Find the five-letter word in six guesses.','A B C', ['amber','crane','olive','tiger','flame','music','pearl','cello','drive','smile','frame','water','cloud','beach','grass','chair','storm','light','charm','train','piano','world','fresh','stone','glass','bread','plant','river','power','dream'], () => ({type:'word',prompt:'Guess the five-letter English word.'}), (answer,s,a) => {
  const guess = normalize(a.value);
  if (!dictionary.has(guess)) throw Error('Enter a valid five-letter English word.');
  const marks = matches(guess,answer);
  s.log.push({guess,marks});
  if (guess === answer || s.log.length === 6) finish(s,guess === answer ? 7-s.log.length : 0,answer.toUpperCase(),guess === answer);
});
