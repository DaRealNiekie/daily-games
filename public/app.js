import { coverImage, videoReveal } from './media.js';
import { mountDash } from './dash.js';
import { guides } from './game-guide.js';
import { mountWorldMap } from './world-map.js';
import { mountBeat } from './beat.js';
import { mountFilmPlayer, mountYouTubeClip } from './film-player.js';

const main = document.querySelector('main');
const featured = ['music-flash', 'word-of-the-day', 'pokedex-quest'];
const retainsGuessPosition = game => game === 'word-of-the-day' || game === 'pokedex-quest';
let catalogue;
let routeVersion = 0;
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function button(text, action, secondary = false) {
  const node = element('button', text, secondary ? 'secondary' : undefined);
  node.type = 'button'; node.onclick = action; return node;
}
function link(text, href, className) {
  const node = element('a', text, className); node.href = href; return node;
}
async function api(url, body) {
  const response = await fetch('/api/' + url, body === undefined ? undefined : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error);
  return result;
}
const status = () => { const node = element('p', '', 'status'); node.setAttribute('role', 'status'); return node; };
const formatDate = date => new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date + 'T12:00:00Z'));
function hero(title, description, date) {
  const row = element('section', undefined, 'hero');
  const text = element('div');
  text.append(element('h1', title), element('p', description, 'muted'));
  row.append(text);
  if (date) row.append(element('time', formatDate(date), 'date'));
  main.append(row);
}
function optionsList(input, values, limit=8) {
  const list = element('datalist');
  list.id = 'suggestions';
  const searchKey = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const catalogue = values.map(value => ({ value, key: searchKey(value) }));
  const refresh = () => {
    const query = searchKey(input.value.trim());
    const matches = query ? catalogue.filter(item => item.key.includes(query)) : [];
    matches.sort((a, b) => Number(b.key.startsWith(query)) - Number(a.key.startsWith(query)));
    list.replaceChildren(...matches.slice(0, limit).map(({value}) => {
      const option = element('option');
      option.value = value;
      return option;
    }));
  };
  input.addEventListener('input', refresh);
  refresh();
  input.setAttribute('list', list.id);
  return list;
}
function card(game, mode, getDate, message) {
  const node = element('article', undefined, 'card');
  if (game.art && mode === 'daily') {
    const art = element('div', game.art, game.id === 'track-hunt' ? 'art track-hunt-art' : 'art'); art.setAttribute('aria-hidden', 'true'); node.append(art);
  }
  node.append(element('h3', game.title), element('p', game.description));
  const open = async variant => {
    const route = routeVersion;
    for (const choice of node.querySelectorAll('button')) choice.disabled = true;
    try {
      const run = await api('runs', { game: game.id, date: getDate(), mode, variant });
      if (route === routeVersion) {
        location.hash = (run.mode === 'daily' && (run.done || run.won) ? 'daily-complete/' : 'run/') + run.id;
      }
    } catch (error) { if (route === routeVersion) message.textContent = error.message; }
    finally { for (const choice of node.querySelectorAll('button')) choice.disabled = false; }
  };
  node.append(button('Play', () => open(game.id==='border-route'?'easy':'standard')));
  if (game.id === 'track-hunt') node.append(button('Daily 5 format', () => open('five'), true));
  if (game.id === 'album-zoom' && mode === 'practice') node.append(button('Track clues', () => open('tracks'), true));
  if (game.id === 'sudoku-sprint') node.append(button('9 × 9', () => open('advanced'), true));
  return node;
}
function showCatalogue(mode) {
  const { date, games } = catalogue;
  const title = mode === 'practice' ? 'Practice' : 'The Daily Arcade';
  const description = mode === 'practice' ? 'Play a new round at your own pace.' : 'A fresh round of games, every day.';
  hero(title, description, mode === 'daily' ? date : undefined);
  const getDate = () => date;
  const message = status(); main.append(message);
  const sections = new Map();
  if (mode === 'daily') {
    const grid = element('div', undefined, 'grid featured');
    for (const id of featured) grid.append(card(games.find(game => game.id === id), mode, getDate, message));
    main.append(grid);
  }
  for (const game of games) {
    if (mode === 'daily' && featured.includes(game.id)) continue;
    if (!sections.has(game.category)) sections.set(game.category, element('div', undefined, 'grid'));
    sections.get(game.category).append(card(game, mode, getDate, message));
  }
  for (const [category, grid] of sections) main.append(element('h2', category), grid);
}
function shareText(run) {
  const grid = run.log.filter(item => item.marks).map(item => item.marks.map(mark => ({ exact: '🟩', present: '🟨', absent: '⬛' })[mark]).join('')).join('\n');
  return ['Daily Arcade · ' + run.title + ' · ' + run.date, 'Score: ' + run.score, grid].filter(Boolean).join('\n');
}
function feedbackTable(headers,rows){
  const wrapper=element('div',undefined,'table-scroll');
  const table=element('table',undefined,'feedback-table');
  const heading=table.createTHead().insertRow();
  for(const label of headers){
    const cell=element('th',label);cell.scope='col';heading.append(cell);
  }
  const body=table.createTBody();
  for(const values of rows){
    const row=body.insertRow();
    for(const entry of values){
      const cell=row.insertCell();
      if(typeof entry==='string'){cell.textContent=entry;continue;}
      if(entry.mark)cell.classList.add(entry.mark);
      cell.append(element('strong',entry.value));
      if(entry.direction)cell.append(element('small',entry.direction));
    }
  }
  wrapper.append(table);
  return wrapper;
}
function ladderLog(run){
  const ladder=run.view??run.ladder;
  if(!ladder?.start)return null;
  const legend={exact:'Right spot',present:'Elsewhere',absent:'No match'};
  const headers=['Move',...[...ladder.start].map((_,i)=>'Letter '+(i+1))];
  const rows=(ladder.steps??[]).map(({word,marks},i)=>[String(i+1),...[...word].map((letter,j)=>({value:letter.toUpperCase(),mark:marks[j],direction:legend[marks[j]]}))]);
  const middle=feedbackTable(headers,rows);
  middle.classList.add('ladder-scroll');
  const table=middle.querySelector('table');
  const start=table.tHead.insertRow(0).insertCell();
  start.colSpan=headers.length;start.className='endpoint';start.textContent='Start · '+ladder.start.toUpperCase();
  const goal=table.createTFoot().insertRow().insertCell();
  goal.colSpan=headers.length;goal.className='endpoint';goal.textContent='Goal · '+ladder.target.toUpperCase();
  const wrap=element('div',undefined,'ladder-path');
  wrap.append(middle);
  return wrap;
}
function logs(run) {
  const node=element('div',undefined,'round-history');
  if(run.game==='letter-ladder'){
    const ladder=ladderLog(run);
    if(ladder)return ladder;
  }
  if(run.game==='pokedex-quest' && run.log.some(item=>item.cells)){
    const rows=run.log.filter(item=>item.cells).map(({guess,cells})=>[
      guess,...(cells.length===5?[...cells.slice(0,2),...cells.slice(3)]:cells)
    ]);
    node.append(feedbackTable(['Pokémon','Type','Generation','Height','Weight'],rows));
    for(const legacy of run.log.filter(item=>typeof item==='string'))node.append(element('p',legacy));
    return node;
  }
  if(run.game==='code-breaker' && run.log.some(item=>item.marks)){
    const legend={exact:'Right spot',present:'Elsewhere',absent:'No match'};
    const rows=run.log.filter(item=>item.marks).map(({guess,marks},i)=>[
      String(i+1),...[...guess].map((digit,j)=>({value:digit,mark:marks[j],direction:legend[marks[j]]}))
    ]);
    node.append(feedbackTable(['Try','Digit 1','Digit 2','Digit 3','Digit 4'],rows));
    for(const legacy of run.log.filter(item=>typeof item==='string'))node.append(element('p',legacy));
    return node;
  }
  if(run.game==='word-of-the-day'){
    const legend={exact:'right spot',present:'elsewhere',absent:'no match'};
    for(let i=0;i<6;i++){
      const attempt=run.log[i];
      const row=element('div',undefined,'word-row');
      row.setAttribute('aria-label','Guess '+(i+1));
      for(let j=0;j<5;j++){
        const letter=attempt?.guess[j]?.toUpperCase()??'';
        const mark=attempt?.marks[j];
        const cell=element('span',letter,'letter '+(mark??'empty'));
        if(mark){cell.setAttribute('aria-label',letter+' '+legend[mark]);cell.title=legend[mark];}
        row.append(cell);
      }
      node.append(row);
    }
    return node;
  }
  if(!run.log.length)return node;
  const list=element('ol',undefined,'log');
  run.log.forEach(item=>list.append(element('li',item)));
  node.append(list);
  return node;
}
function wordKeyboard(attempts, input, form) {
  const priority = {absent:1, present:2, exact:3};
  const labels = {absent:'no match', present:'wrong position', exact:'correct position', unused:'not yet guessed'};
  const marks = new Map();
  for (const {guess, marks: feedback} of attempts) {
    for (const [index, letter] of [...guess].entries()) {
      const mark = feedback[index];
      if (priority[mark] > (priority[marks.get(letter)] ?? 0)) marks.set(letter, mark);
    }
  }
  const keyboard = element('div', undefined, 'word-keyboard');
  keyboard.setAttribute('role', 'group');
  keyboard.setAttribute('aria-label', 'Word of the Day keyboard');
  const edit = letter => {
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    if (letter && input.value.length - (end - start) >= input.maxLength) return;
    input.setRangeText(letter, !letter && start === end ? Math.max(0, start - 1) : start, end, 'end');
  };
  for (const [index, letters] of ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].entries()) {
    const row = element('div', undefined, 'word-keyboard-row');
    if (index === 2) row.append(button('Enter', () => form.requestSubmit(), true));
    for (const letter of letters) {
      const mark = marks.get(letter) ?? 'unused';
      const key = button(letter.toUpperCase(), () => edit(letter));
      key.className = 'word-key ' + mark;
      key.title = labels[mark];
      key.setAttribute('aria-label', letter.toUpperCase() + ', ' + labels[mark]);
      row.append(key);
    }
    if (index === 2) {
      const backspace = button('⌫', () => edit(''), true);
      backspace.setAttribute('aria-label', 'Backspace');
      row.append(backspace);
    }
    keyboard.append(row);
  }
  return keyboard;
}

function startPractice(run, repeat = false) {
  return api('runs', { game: run.game, mode: 'practice', variant: run.variant, previous: run.id, repeat });
}
function replayActions(run,message){
  const controls=element('div',undefined,'controls replay');
  const open=async repeat=>{
    const version=routeVersion;
    for(const choice of controls.querySelectorAll('button'))choice.disabled=true;
    try{
      const next=await startPractice(run,repeat);
      if(version===routeVersion)location.hash='run/'+next.id;
    }catch(error){if(version===routeVersion)message.textContent=error.message;}
    finally{for(const choice of controls.querySelectorAll('button'))choice.disabled=false;}
  };
  let timer;
  const clear=()=>{clearTimeout(timer);timer=undefined;};
  controls.append(button('New puzzle',()=>{clear();open(false);}),button('Retry this puzzle',()=>{clear();open(true);},true),link('Choose a game','#practice'));
  if(run.mode==='practice'){
    const toggle=element('input');toggle.type='checkbox';
    toggle.checked=sessionStorage.getItem('arcade-auto-next')==='true';
    const label=element('label',' Auto-next after a win');label.prepend(toggle);
    controls.append(label);
    const won=run.done&&run.won||run.game==='daily-dash'&&run.won&&run.log.at(-1)?.startsWith('Finish');
    const schedule=()=>{
      clear();
      if(toggle.checked&&won){
        message.textContent='Next puzzle opens in 12 seconds.';
        timer=setTimeout(()=>{if(controls.isConnected)open(false);},12000);
      }else if(message.textContent==='Next puzzle opens in 12 seconds.')message.textContent='';
    };
    toggle.onchange=()=>{sessionStorage.setItem('arcade-auto-next',String(toggle.checked));schedule();};
    controls.addEventListener('focusin',event=>{if(event.target!==toggle&&timer){clear();message.textContent='Automatic advance paused.';}});
    schedule();
  }
  return controls;
}
function timelineView(v,submit){
  const list=element('ol',undefined,'timeline');
  const slot=(title,value)=>{
    const row=element('li',undefined,'timeline-slot');
    row.append(button(title,()=>submit({value}),true));list.append(row);
  };
  for(const [index,[track,year]] of v.placed.entries()){
    slot(index===0?'Place before '+track:'Place here',v.options[index]);
    const row=element('li',undefined,'timeline-song');
    row.append(element('time',String(year)),element('strong',track));
    list.append(row);
  }
  slot('Place at the end',v.options.at(-1));
  return list;
}
function sudokuView(panel,v,submit,message){
  const grid=element('div',undefined,'tiles sudoku');
  grid.style.gridTemplateColumns='repeat('+v.n+',1fr)';
  const fields=[];
  let selected;
  async function setCell(index,digit){
    if(!Number.isInteger(digit)||digit<0||digit>v.n){
      message.textContent='Enter a digit from 1 to '+v.n+'.';return;
    }
    const result=await submit({kind:'cell',index,value:digit},false);
    if(!result?.view||!grid.isConnected)return;
    const field=fields[index];
    field.value=result.view.values?.[index]||'';
  }
  for(const [index,clue] of v.clues.entries()){
    const input=element('input');
    fields.push(input);
    input.readOnly=Boolean(clue);input.inputMode='numeric';input.maxLength=1;input.autocomplete='off';
    input.value=v.values?.[index]||clue||'';
    input.setAttribute('aria-label','Row '+(Math.floor(index/v.n)+1)+', column '+(index%v.n+1)+(clue?', fixed':''));
    if(index%v.n%3===2&&index%v.n!==v.n-1)input.style.borderRightWidth='3px';
    if((Math.floor(index/v.n)+1)%(v.n===6?2:3)===0)input.style.borderBottomWidth='3px';
    const select=()=>{
      fields[selected]?.classList.remove('selected-cell');
      selected=clue?undefined:index;
      if(!clue){input.classList.add('selected-cell');input.select();}
    };
    input.onfocus=select;
    input.onclick=select;
    input.oninput=()=>{
      if(/^\d?$/.test(input.value)&&Number(input.value)<=v.n)setCell(index,Number(input.value));
      else {message.textContent='Enter a digit from 1 to '+v.n+'.';input.value='';}
    };
    grid.append(input);
  }
  const keypad=element('div',undefined,'controls keypad');
  const use=digit=>{
    if(selected===undefined){message.textContent='Select an editable cell first.';return;}
    setCell(selected,digit);
  };
  for(let digit=1;digit<=v.n;digit++)keypad.append(button(String(digit),()=>use(digit),true));
  keypad.append(button('Clear cell',()=>use(0),true));
  const controls=element('div',undefined,'controls');
  controls.append(button('Check grid',()=>submit({kind:'check'})),button('Undo',()=>submit({kind:'undo'}),true));
  panel.append(grid,keypad,controls);
}
function borderDifficultyPicker(run,message){
  const controls=element('div',undefined,'controls');
  controls.setAttribute('role','group');
  controls.setAttribute('aria-label','Difficulty');
  for(const [variant,label] of [['easy','Easy'],['normal','Normal'],['hard','Hard']]){
    const choice=button(label,async()=>{
      if(run.variant===variant)return;
      const version=routeVersion;
      for(const item of controls.querySelectorAll('button'))item.disabled=true;
      try{
        const next=await api('runs',{game:run.game,mode:run.mode,date:run.mode==='practice'?undefined:run.date,variant});
        if(version===routeVersion)location.hash='run/'+next.id;
      }catch(error){if(version===routeVersion)message.textContent=error.message;}
      finally{for(const item of controls.querySelectorAll('button'))item.disabled=false;}
    },variant!==run.variant);
    choice.setAttribute('aria-pressed',String(variant===run.variant));
    controls.append(choice);
  }
  return controls;
}
function showDailyComplete(run) {
  const panel = element('section', undefined, 'round');
  const controls = element('div', undefined, 'controls');
  const message = status();
  const start = button('Start new game', async () => {
    const version = routeVersion;
    start.disabled = true;
    message.textContent = '';
    try {
      const next = await startPractice(run);
      if (version === routeVersion) location.hash = 'run/' + next.id;
    } catch (error) {
      if (version === routeVersion) message.textContent = error.message;
    } finally { start.disabled = false; }
  });
  controls.append(start, link('Show the daily ' + run.title + ' results', '#results/' + run.id, 'button'));
  panel.append(link('All games', '#today'), element('h1', run.title),
    element('p', 'You completed the daily ' + run.title + '.'), controls, message);
  main.replaceChildren(panel);
  start.focus();
}
function showRound(run, focus, resultsOnly = false) {
  main.replaceChildren();
  const panel = element('section', undefined, 'round');
  panel.append(link('All games', '#today'), element('h1', run.title), element('p', formatDate(run.date) + ' · ' + run.mode, 'muted'));
  const message = status();
  if(run.game==='border-route')panel.append(borderDifficultyPicker(run,message));
  if(guides[run.game]){
    const instructions=element('details',undefined,'game-guide');
    instructions.open=!run.done && run.log.length===0;
    instructions.append(element('summary','How to play'),element('p',guides[run.game]));
    panel.append(instructions);
  }
  panel.append(message);
  main.append(panel);
  const version = routeVersion;
  let queue = Promise.resolve();
  let pending = false;
  function submit(action, rerender = true) {
    if (rerender && pending) return;
    if (rerender) pending = true;
    queue = queue.then(async () => {
      try {
        const result = await api('runs/' + run.id, action);
        if (version !== routeVersion) return;
        const newTrack=result.credits?.at(-1);
        if(run.game==='track-hunt'&&newTrack?.correct&&result.credits.length>(run.credits?.length??0)){
          const toast=element('div',undefined,'track-toast');
          toast.setAttribute('role','status');
          toast.append(element('strong','Correct!'),element('span',newTrack.title+' — '+newTrack.artist));
          panel.append(toast);
          await new Promise(resolve=>setTimeout(resolve,1000));
          toast.remove();
          if(version!==routeVersion)return;
        }
        if (rerender) {
          const keepPosition = retainsGuessPosition(run.game);
          const position = keepPosition ? {left:window.scrollX, top:window.scrollY, behavior:'instant'} : null;
          const focusInput = keepPosition
            ? document.activeElement === panel.querySelector('form input')
            : Boolean(panel.querySelector('form'));
          showRound(result, focusInput);
          if (position) window.scrollTo(position);
        } else message.textContent = '';
        return result;
      } catch (error) { if (version === routeVersion) message.textContent = error.message; }
      finally { if (rerender) pending = false; }
    });
    return queue;
  }
  if (run.done || (resultsOnly && run.won)) {
    panel.append(element('h2', run.won ? 'Challenge complete' : 'Round over'), element('p', 'Score: ' + run.score), element('p', run.reveal ?? ''));
    if(run.view?.type==="border"){
      panel.append(element("p",run.view.path.join(" → "),"route-progress"));
      mountWorldMap(panel,run.view);
    }
    if (run.artwork) {
      panel.append(coverImage(run.artwork.image, 4, run.artwork.title, run.artwork.photoClue), element('p'));
      const artworkCredit=element('p',undefined,'muted');
      artworkCredit.append(link(run.artwork.photoClue?'Photo source':'Album artwork source',run.artwork.source));
      if(run.artwork.credit)artworkCredit.append(document.createTextNode(' · '+run.artwork.credit));
      if(run.artwork.cropped)artworkCredit.append(document.createTextNode(' · Cropped from the original'));
      if(run.artwork.license)artworkCredit.append(document.createTextNode(' · '),link(run.artwork.licenseName,run.artwork.license));
      if(run.artwork.original)artworkCredit.append(document.createTextNode(' · '),link('Original album artwork',run.artwork.original));
      panel.append(artworkCredit);
    }
    for (const credit of run.credits ?? []) {
      const row = element('p', credit.title + (credit.artist ? ' by ' + credit.artist : ''));
      if (credit.musicbrainz) row.append(document.createTextNode(' · '), link('MusicBrainz', credit.musicbrainz));
      panel.append(row, videoReveal(credit.youtube, credit.title));
    }
    for (const source of run.sources ?? []) {
      const row = element('p');
      row.append(link(source.label, source.url));
      panel.append(row);
    }
    panel.append(logs(run), button('Copy result', async () => {
      try { await navigator.clipboard.writeText(shareText(run)); message.textContent = 'Copied.'; }
      catch { message.textContent = shareText(run); }
    }));
    panel.append(replayActions(run,message));
    return;
  }
  const v = run.view;
  let keyboard;
  const musicVideo=run.game==='music-flash'&&v.clip?element('div'):null;
  if(v.difficulty)panel.append(element('p',v.difficulty,'muted'));
  if(v.direct&&v.path.length===1)panel.append(element('p','These countries share a border. Enter the destination to finish.','muted'));
  panel.append(element('p', v.prompt, 'clue'));
  if (run.hint) panel.append(element('p', run.hint, 'muted'));
  if (v.cover) panel.append(coverImage(v.cover, run.stage, undefined, v.photoClue));
  if(v.audioClip){
    const audio=element('audio');
    audio.src=v.audioClip.url;
    audio.preload='auto';
    const timing=v.audioClip.duration+' s';
    const play=button('Play '+timing,async()=>{
      audio.currentTime=0;
      try{
        await audio.play();
        if(!audio.isConnected)audio.pause();
      }catch{
        message.textContent='The audio clip could not play. Try again or choose Skip.';
      }
    });
    const playback=element('div',undefined,'controls');
    audio.onplay=()=>{
      const observer=new MutationObserver(()=>{
        if(audio.isConnected)return;
        audio.pause();
        observer.disconnect();
      });
      observer.observe(main,{childList:true,subtree:true});
      audio.onpause=()=>observer.disconnect();
      audio.onended=()=>{
        observer.disconnect();
        play.textContent='Replay '+timing;
      };
    };
    playback.append(audio,play);
    panel.append(element('p','Clip '+v.attempt+' of '+v.total,'muted'),playback);
  }
  if(run.game==='film-flash'&&v.clip){
    panel.append(element('p','Clip '+v.attempt+' of '+v.total,'muted'));
    mountFilmPlayer(panel,v.clip);
  }
  if(musicVideo){
    panel.append(element('p','Clip '+v.attempt+' of '+v.total,'muted'));
    mountYouTubeClip(panel,v.clip,musicVideo);
  }
  if(v.type==='clue'&&v.clues?.length){
    const list=element('ol',undefined,run.game==='track-hunt'?'clue-list track-hunt-clues':'clue-list');
    for(const [index,clue] of v.clues.entries()){
      const current=index===v.clues.length-1;
      const item=element('li',undefined,current?'current-clue':undefined);
      if(current)item.append(element('strong','Current clue'));
      item.append(element('span',clue));
      list.append(item);
    }
    panel.append(list);
  }
  if(v.photo){
    const figure=element('figure',undefined,'product-photo');
    const image=element('img');image.src=v.photo.url;image.alt='Photo of the product';image.loading='lazy';
    const caption=element('figcaption');
    caption.append(link(v.photo.credit,v.photo.source),document.createTextNode(' · cropped or resized · '),link('License',v.photo.license));
    figure.append(image,caption);panel.append(figure);
  }
  if(v.type==='border'){
    const route=element('p',v.path.join(' → '),'route-progress');
    panel.append(route);
    mountWorldMap(panel,v);
    if(v.pin)panel.append(element('p',v.pin.message,'map-feedback '+v.pin.mark));
    panel.append(link('Map data · Natural Earth','https://www.naturalearthdata.com/'));
  }
  if(v.type==='timeline')panel.append(timelineView(v,submit));
  else if (v.type === 'choices') {
    if (v.total) panel.append(element('p', 'Question ' + (run.stage + 1) + ' of ' + v.total + ' · Score ' + run.score, 'muted'));
    if(v.bonus)panel.append(element('p',v.bonus,'muted'));
    if(v.feedback)panel.append(element('p',v.feedback,'choice-feedback'));
    const controls = element('div', undefined, 'controls choice-controls');
    const wager = element('input');
    if (v.wager) { wager.type = 'number'; wager.min = 0; wager.max = Math.min(20, run.score); wager.value = Math.min(10, run.score); const label = element('label', 'Points to wager '); label.append(wager); controls.append(label); }
    v.options.forEach(value => controls.append(button(value, () => submit({ value, wager: wager.value }))));
    if (v.hintable && !run.hint) controls.append(button('Show hint', () => submit({ kind: 'hint' }), true));
    panel.append(controls);
  } else if (v.type === 'group') {
    const tiles = element('div', undefined, 'tiles');
    tiles.style.gridTemplateColumns = 'repeat(4,1fr)';
    const selected = new Set();
    for (const value of v.options) {
      const tile = button(value, () => {
        if (selected.has(value)) selected.delete(value);
        else if (selected.size < 4) selected.add(value);
        tile.setAttribute('aria-pressed', selected.has(value));
      }, true);
      tile.setAttribute('aria-pressed', 'false'); tiles.append(tile);
    }
    const groupControls=element('div',undefined,'controls');
    groupControls.append(button('Submit group',()=>submit({value:[...selected]})));
    if(v.hintable)groupControls.append(button('Show category hint',()=>submit({kind:'hint'}),true));
    panel.append(tiles,groupControls);
  } else if (v.type === 'sudoku') {
    sudokuView(panel,v,submit,message);
  } else if (v.type === 'beat') {
    mountBeat(panel,v,submit,message);
  } else if (v.type === 'dash') {
    if (run.reveal) panel.append(element('p', run.reveal));
    mountDash(panel, v, submit, run.log.at(-1));
  } else {
    const form = element('form');
    const input = element('input');
    input.type = 'text'; input.autocomplete = 'off'; input.maxLength = 100;
    input.setAttribute('aria-label', v.near ? 'Calculation' : 'Your guess');
    if (run.game === 'code-breaker') {input.inputMode='numeric';input.maxLength=4;}
    if (run.game === 'price-drop') input.inputMode='decimal';
    if (run.game === 'word-of-the-day') input.maxLength=5;
    const send = element('button', 'Submit'); send.type = 'submit'; form.append(input, send);
    const suggestions = v.type === 'border' ? v.countries : v.options;
    if (suggestions) form.append(optionsList(input, suggestions, run.game==='film-flash'?suggestions.length:8));
    form.onsubmit = event => { event.preventDefault(); submit({ value: input.value }); };
    if (v.type === 'word') keyboard = wordKeyboard(run.log, input, form);
    if (v.type === 'clue') form.append(button('Skip', () => submit({ kind: 'skip' }), true));
    if (v.undo) form.append(button('Undo', () => submit({ kind: 'undo' }), true));
    if (v.near) form.append(button('Submit near miss', () => submit({ kind: 'near', value: input.value }), true));
    if(v.carry!==undefined){
      input.value=String(v.carry);
      form.append(button('Start over',()=>submit({kind:'reset-calculation'}),true));
    }
    if(v.tiles){
      const keypad=element('div',undefined,'controls number-tiles');
      for(const token of [...v.tiles,'+','−','*','/','(',')']){
        keypad.append(button(String(token),()=>{
          const start=input.selectionStart??input.value.length;
          const end=input.selectionEnd??start;
          input.setRangeText(String(token),start,end,'end');
          input.focus();
        },true));
      }
      panel.append(keypad);
    }
    panel.append(form);
    if (focus) {
      input.focus(retainsGuessPosition(run.game) ? {preventScroll:true} : undefined);
      if(v.carry!==undefined)input.setSelectionRange(input.value.length,input.value.length);
    }
  }
  if(v.type!=='border'&&run.game!=='track-hunt'&&run.game!=='soundtrack-detective')panel.append(logs(run));
  if(keyboard)panel.append(keyboard);
  const moves=panel.querySelector('.ladder-scroll');
  if(moves)moves.scrollTop=moves.scrollHeight;
  if(v.type==='dash'||run.mode==='practice')panel.append(replayActions(run,message));
  if(musicVideo)panel.append(musicVideo);
}
function profileInput(name, label, type, autocomplete) {
  const field = element('label', label + ' ');
  const input = element('input');
  Object.assign(input, {name, type, autocomplete, required:true});
  field.append(input);
  return field;
}

function profileUpdate(message) {
  let pending = false;
  return async (endpoint, data) => {
    if (pending) return;
    pending = true;
    const version = routeVersion;
    message.textContent = '';
    try {
      await api(endpoint, data);
      if (version === routeVersion) await route();
    } catch (error) {
      if (version === routeVersion) message.textContent = error.message;
    } finally { pending = false; }
  };
}

function avatarIcon(slot, available) {
  const icon = element('span', undefined, 'profile-avatar');
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = String(slot);
  if (available.includes(slot)) {
    const photo = element('img');
    photo.alt = '';
    photo.src = '/avatars/' + slot;
    photo.onerror = () => { icon.textContent = String(slot); };
    icon.replaceChildren(photo);
  }
  return icon;
}

function profileHeading(account, avatars) {
  const heading = element('section', undefined, 'hero profile-heading');
  heading.append(avatarIcon(account.avatar, avatars), element('h1', account.username));
  main.append(heading);
}

function showProfile(profile) {
  const message = status();
  const update = profileUpdate(message);
  if (!profile.account) {
    hero('Your profile', 'Sign in to compare daily scores with friends.');
    const form = element('form', undefined, 'profile-auth');
    form.append(element('h2', 'Sign in'), message);
    form.append(profileInput('username', 'Username', 'text', 'username'),
      profileInput('password', 'Password', 'password', 'current-password'));
    for (const [label, value] of [['Sign in', 'login'], ['Create account', 'register']]) {
      const submit = element('button', label, value === 'register' ? 'secondary' : undefined);
      Object.assign(submit, {type:'submit', value});
      form.append(submit);
    }
    form.onsubmit = event => {
      event.preventDefault();
      update(event.submitter?.value ?? 'login', Object.fromEntries(new FormData(form)));
    };
    main.append(form);
    return;
  }
  profileHeading(profile.account, profile.avatars);
  const avatarPicker = element('div', undefined, 'avatar-picker');
  for (let slot = 1; slot <= 10; slot++) {
    const choice = button('', () => update('profile/avatar', {slot}), true);
    choice.setAttribute('aria-label', 'Avatar ' + slot);
    choice.setAttribute('aria-pressed', String(slot === profile.account.avatar));
    choice.append(avatarIcon(slot, profile.avatars));
    avatarPicker.append(choice);
  }
  main.append(element('h2', 'Choose an avatar'), avatarPicker, message);
  if (profile.stats.length) {
    main.append(element('h2', 'Streaks'));
    for (const entry of profile.stats) main.append(element('p', entry.title + ' · ' + entry.streak + ' days'));
  }
  const history = element('section', undefined, 'profile-history');
  history.append(element('h2', 'Results'));
  if (!profile.results.length) history.append(element('p', 'Finish a round to see it here.'));
  else {
    const table = element('table', undefined, 'feedback-table');
    const header = table.createTHead().insertRow();
    for (const label of ['Game', 'Date', 'Mode', 'Score']) {
      const cell = element('th', label);
      cell.scope = 'col';
      header.append(cell);
    }
    const rows = table.createTBody();
    for (const result of profile.results) {
      const game = element('td');
      game.append(link(result.title, '#results/' + result.id));
      rows.insertRow().append(game, element('td', formatDate(result.date)),
        element('td', result.mode), element('td', String(result.score)));
    }
    const wrap = element('div', undefined, 'table-scroll');
    wrap.append(table);
    history.append(wrap);
  }
  if (profile.pages > 1) {
    const pages = element('nav', undefined, 'controls');
    pages.setAttribute('aria-label', 'Result pages');
    if (profile.page > 1) pages.append(link('Previous', '#profile/' + (profile.page - 1), 'button'));
    pages.append(element('span', 'Page ' + profile.page + ' of ' + profile.pages));
    if (profile.page < profile.pages) pages.append(link('Next', '#profile/' + (profile.page + 1), 'button'));
    history.append(pages);
  }
  const signOut = element('div', undefined, 'controls profile-sign-out');
  signOut.append(button('Sign out', () => update('logout', {}), true));
  main.append(history, signOut);
}

function scoreComparison(heading, players) {
  const section = element('section', undefined, 'friend-comparison');
  section.append(element('h2', heading));
  const key = ({game,variant}) => game + '/' + variant;
  const games = new Map(players.flatMap(player => player.scores.map(score => [key(score), score])));
  if (!games.size) {
    section.append(element('p', 'No finished dailies yet.', 'muted'));
    return section;
  }
  const wrap = element('div', undefined, 'table-scroll friend-score-scroll');
  wrap.tabIndex = 0;
  wrap.setAttribute('aria-label', heading);
  const table = element('table', undefined, 'feedback-table friend-scores');
  const header = table.createTHead().insertRow();
  for (const label of ['Game', ...players.map(player => player.username)]) {
    const cell = element('th', label);
    cell.scope = 'col';
    header.append(cell);
  }
  const rows = table.createTBody();
  for (const [id, {title, variant}] of [...games].sort((a,b) => a[1].title.localeCompare(b[1].title))) {
    const row = rows.insertRow();
    const label = element('th', title + (variant === 'standard' ? '' : ' · ' + variant));
    label.scope = 'row';
    row.append(label);
    for (const player of players) {
      const score = player.scores.find(result => key(result) === id)?.score;
      row.append(element('td', score === undefined ? '—' : String(score)));
    }
  }
  wrap.append(table);
  section.append(wrap);
  return section;
}

function showFriends({social, date, avatars}) {
  hero('Friends', 'Add friends and compare your daily scores.');
  if (!social) {
    main.append(link('Sign in to add friends', '#profile', 'button'));
    return;
  }
  const message = status();
  const update = profileUpdate(message);
  const request = (username, action) => update('friends', {username, action});
  const form = element('form', undefined, 'controls');
  form.append(profileInput('username', 'Friend’s username', 'text', 'off'), element('button', 'Send friend request'));
  form.onsubmit = event => {
    event.preventDefault();
    request(new FormData(form).get('username'), 'request');
  };
  main.append(form, message);
  for (const name of social.incoming) {
    const row = element('div', undefined, 'controls');
    row.append(element('span', 'Request from ' + name),
      button('Accept', () => request(name, 'accept')),
      button('Decline', () => request(name, 'remove'), true));
    main.append(row);
  }
  for (const name of social.outgoing) {
    const row = element('div', undefined, 'controls');
    row.append(element('span', 'Request sent to ' + name), button('Cancel', () => request(name, 'remove'), true));
    main.append(row);
  }
  if (!social.friends.length) {
    main.append(element('p', 'Add a friend to compare daily scores.'));
    return;
  }
  const cards = element('div', undefined, 'grid friend-cards');
  for (const friend of social.friends) {
    const card = element('article', undefined, 'card');
    card.append(avatarIcon(friend.avatar, avatars), element('h3', friend.username),
      link('View profile', '#friends/' + encodeURIComponent(friend.username), 'button'),
      button('Remove friend', () => request(friend.username, 'remove'), true));
    cards.append(card);
  }
  const scoreColumns = (own, field) => [{username:'You',scores:own},
    ...social.friends.map(friend => ({username:friend.username,scores:friend[field]}))];
  main.append(cards, scoreComparison('Today vs. friends · ' + formatDate(date), scoreColumns(social.today, 'results')),
    scoreComparison('Daily high scores', scoreColumns(social.highScores, 'highScores')));
}

function showFriendProfile({friend, date, avatars}) {
  profileHeading(friend, avatars);
  main.append(link('Back to friends', '#friends'),
    scoreComparison('Today · ' + formatDate(date), [{username:friend.username,scores:friend.results}]),
    scoreComparison('Daily high scores', [{username:friend.username,scores:friend.highScores}]));
}

async function route() {
  const version = ++routeVersion;
  main.replaceChildren(element('p', 'Loading…', 'muted'));
  try {
    const path = location.hash.slice(1) || 'today';
    const runRoute = /^(run|daily-complete|results)\/([a-f0-9-]+)$/.exec(path);
    if (runRoute) {
      const [, view, id] = runRoute;
      const run = await api('runs/' + id);
      if (version !== routeVersion) return;
      if (view === 'daily-complete' && run.mode === 'daily' && (run.done || run.won)) showDailyComplete(run);
      else showRound(run, false, view === 'results');
      return;
    }
    const profileRoute = /^profile(?:\/(\d+))?$/.exec(path);
    if (profileRoute) {
      const profile = await api('profile?page=' + (profileRoute[1] ?? '1'));
      if (version !== routeVersion) return;
      main.replaceChildren();
      showProfile(profile);
      return;
    }
    if (path === 'friends' || path.startsWith('friends/')) {
      const friend = path === 'friends' ? null : decodeURIComponent(path.slice(8));
      const data = await api(friend === null ? 'friends' : 'friends/profile?username=' + encodeURIComponent(friend));
      if (version !== routeVersion) return;
      main.replaceChildren();
      if (friend === null) showFriends(data);
      else showFriendProfile(data);
      return;
    }
    catalogue = await api('catalogue');
    if (version !== routeVersion) return;
    main.replaceChildren();
    showCatalogue(path === 'practice' ? 'practice' : 'daily');
  } catch (error) { if (version === routeVersion) main.replaceChildren(element('p', error.message, 'status'), link('All games', '#today')); }
}
window.addEventListener('hashchange', route);
route();
