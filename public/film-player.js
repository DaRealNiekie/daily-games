export function mountFilmPlayer(parent,clip){
  const area=document.createElement('section');
  area.className='film-player';
  const video=document.createElement('video');
  video.src=clip.url;
  video.preload='auto';
  video.playsInline=true;
  video.disablePictureInPicture=true;
  video.disableRemotePlayback=true;
  video.setAttribute('aria-label','Film trailer excerpt');
  video.style.visibility='hidden';
  const play=document.createElement('button');
  play.type='button';
  play.textContent='Play '+clip.duration+' s';
  const message=document.createElement('p');
  message.setAttribute('role','status');
  area.append(video,play,message);
  parent.append(area);
  const end=Math.min(75,clip.start+clip.duration);
  let active=false, frameId, animationId;
  function stop(){
    if(!active)return;
    active=false;
    if(frameId!==undefined)video.cancelVideoFrameCallback(frameId);
    if(animationId!==undefined)cancelAnimationFrame(animationId);
    frameId=animationId=undefined;
    video.style.visibility='hidden';
    video.pause();
    play.textContent='Replay '+clip.duration+' s';
    play.disabled=false;
    message.textContent='Enter your guess or unlock the next clip.';
  }
  function monitor(){
    if(!active||!area.isConnected){stop();return;}
    if(video.currentTime>=end){stop();return;}
    animationId=requestAnimationFrame(monitor);
  }
  function watchFrame(_,frame){
    if(!active)return;
    if(!area.isConnected){stop();return;}
    if(frame.mediaTime>=end){video.style.visibility='hidden';return;}
    if(frame.mediaTime>=clip.start)video.style.visibility='visible';
    frameId=video.requestVideoFrameCallback(watchFrame);
  }
  video.onplaying=()=>{
    if(!active)return;
    if(!video.requestVideoFrameCallback)video.style.visibility='visible';
  };
  video.ontimeupdate=()=>{if(video.currentTime>=end)stop();};
  video.onended=stop;
  video.onerror=()=>{
    stop();
    message.textContent='The trailer could not load. Try again.';
  };
  play.onclick=async()=>{
    if(active)return;
    active=true;
    play.disabled=true;
    message.textContent='Loading clip…';
    try{
      video.currentTime=clip.start;
      if(video.requestVideoFrameCallback)frameId=video.requestVideoFrameCallback(watchFrame);
      await video.play();
      if(!active)return;
      if(!area.isConnected){stop();return;}
      message.textContent='';
      animationId=requestAnimationFrame(monitor);
    }catch{
      stop();
      message.textContent='The trailer could not play. Try again.';
    }
  };
}
