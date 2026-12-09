export function mountBeat(parent,view,submit,message){
  const stage=document.createElement('div');
  stage.className='beat-stage';
  stage.setAttribute('aria-label','A ball lands once per beat');
  const ball=document.createElement('div');
  ball.className='beat-ball';
  const landing=document.createElement('div');
  landing.className='beat-landing';
  stage.append(ball,landing);
  const controls=document.createElement('div');
  controls.className='controls';
  const play=document.createElement('button');
  play.type='button';play.textContent='Show pattern';
  const tap=document.createElement('button');
  tap.type='button';tap.textContent='Tap beat';tap.disabled=true;
  const sound=document.createElement('input');sound.type='checkbox';sound.checked=true;
  const label=document.createElement('label');label.append(sound,' Sound');
  controls.append(play,tap,label);
  parent.append(stage,controls);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const taps=[];
  let audio;
  function pulse(){
    if(!stage.isConnected)return;
    landing.animate([{opacity:1,transform:'scaleX(1.25)'},{opacity:.4,transform:'scaleX(1)'}],{duration:210});
    if(!audio||audio.state!=='running'||!sound.checked)return;
    const oscillator=audio.createOscillator(), gain=audio.createGain();
    const start=audio.currentTime;
    oscillator.frequency.value=620;
    gain.gain.setValueAtTime(.12,start);
    gain.gain.exponentialRampToValueAtTime(.001,start+.1);
    oscillator.connect(gain);gain.connect(audio.destination);
    oscillator.start(start);oscillator.stop(start+.1);
  }
  play.onclick=async()=>{
    play.disabled=true;tap.disabled=true;taps.length=0;
    message.textContent='Watch the ball land on each beat.';
    if(sound.checked&&globalThis.AudioContext){
      try{audio??=new AudioContext();await audio.resume();}catch{}
    }
    const lead=280;
    for(const beat of view.pattern){
      if(!reduced)setTimeout(()=>{
        if(stage.isConnected)ball.animate([
          {transform:'translateY(0)',opacity:1},
          {transform:'translateY(112px)',opacity:1,offset:lead/(lead+95)},
          {transform:'translateY(112px)',opacity:0}
        ],{duration:lead+95,easing:'linear'});
      },beat);
      setTimeout(pulse,beat+lead);
    }
    setTimeout(()=>{
      if(!stage.isConnected)return;
      tap.disabled=false;play.disabled=false;
      play.textContent='Replay pattern';
      message.textContent='Your turn. Tap '+view.pattern.length+' times.';
      tap.focus();
    },view.pattern.at(-1)+lead+450);
  };
  tap.onclick=()=>{
    taps.push(performance.now());
    pulse();
    message.textContent=taps.length+' / '+view.pattern.length+' taps';
    if(taps.length===view.pattern.length){
      tap.disabled=true;
      submit({value:taps.splice(0)}).then(result=>{if(!result&&tap.isConnected)tap.disabled=false;});
    }
  };
}
