let youtubeApi;

function loadYouTubeApi(){
  if(window.YT?.Player)return Promise.resolve(window.YT);
  if(!youtubeApi){
    youtubeApi=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='https://www.youtube.com/iframe_api';
      window.onYouTubeIframeAPIReady=()=>resolve(window.YT);
      script.onerror=()=>{
        script.remove();
        reject(new Error('YouTube API unavailable'));
      };
      document.head.append(script);
    }).catch(error=>{
      youtubeApi=undefined;
      throw error;
    });
  }
  return youtubeApi;
}

export function mountYouTubeClip(parent,clip,screenParent){
  const area=document.createElement('section');
  area.className='film-player';
  const screen=document.createElement('div');
  screen.className=screenParent?'music-youtube':'film-youtube';
  const play=document.createElement('button');
  play.type='button';
  play.textContent='Play '+clip.duration+' s';
  const message=document.createElement('p');
  message.setAttribute('role','status');
  if(screenParent)screenParent.append(screen);
  else area.append(screen);
  area.append(play,message);
  parent.append(area);

  const segment={
    videoId:clip.youtube,
    startSeconds:clip.start,
    endSeconds:clip.start+clip.duration
  };
  let player,observer;
  const loadError=()=>{
    play.disabled=false;
    message.textContent='YouTube could not play this clip. Try again or choose Skip.';
  };
  const playSegment=()=>{
    player.loadVideoById(segment);
    play.textContent='Replay '+clip.duration+' s';
    play.disabled=false;
    message.textContent='';
  };
  play.onclick=async()=>{
    if(player){
      playSegment();
      return;
    }
    play.disabled=true;
    message.textContent='Loading YouTube clip…';
    try{
      const api=await loadYouTubeApi();
      if(!area.isConnected)return;
      const placeholder=document.createElement('div');
      screen.replaceChildren(placeholder);
      player=new api.Player(placeholder,{
        videoId:clip.youtube,
        playerVars:{origin:location.origin,playsinline:1,start:clip.start,end:Math.ceil(segment.endSeconds)},
        events:{
          onReady:playSegment,
          onError:loadError,
          onAutoplayBlocked:()=>{
            message.textContent='Use the play button in the YouTube player to start the clip.';
          }
        }
      });
      observer=new MutationObserver(()=>{
        if(area.isConnected)return;
        observer.disconnect();
        player.destroy();
      });
      observer.observe(parent.closest('main')?.parentNode ?? document.body,{childList:true,subtree:true});
    }catch{
      loadError();
    }
  };
}

export function mountFilmPlayer(parent,clip){
  if(clip.youtube){
    mountYouTubeClip(parent,clip);
    return;
  }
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
