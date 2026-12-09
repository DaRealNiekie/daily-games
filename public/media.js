export function coverImage(url,stage,title,photoClue=false){
  const frame=document.createElement('div');
  frame.className='cover cover-frame';
  const image=document.createElement('img');
  image.src=url;
  const subject=photoClue?'Photo clue':'Album artwork';
  image.alt=title?subject+' for '+title:subject+', crop '+(stage+1)+' of five';
  image.style.transform='scale('+[5,3.8,2.6,1.6,1][stage]+')';
  frame.append(image);
  return frame;
}

export function videoReveal(id,title){
  const content=document.createElement('div');
  content.className='video-reveal';
  if(!/^[\w-]{11}$/.test(id))return content;
  const trigger=document.createElement('button');
  trigger.type='button';
  trigger.textContent='Play video';
  trigger.onclick=()=>{
    const player=document.createElement('iframe');
    player.src='https://www.youtube-nocookie.com/embed/'+id;
    player.title=title+' on YouTube';
    player.referrerPolicy='strict-origin-when-cross-origin';
    player.allow='encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen=true;
    trigger.replaceWith(player);
  };
  const link=document.createElement('a');
  link.href='https://www.youtube.com/watch?v='+id;
  link.target='_blank';
  link.rel='noopener noreferrer';
  link.textContent='Open on YouTube';
  content.append(trigger,link);
  return content;
}
