const width=760;
const height=310;
const ground=240;
const speed=190;
const size=26;

export function advanceDash(state,obstacles,held,dt){
  let {x,y,vy,grounded,grace=0,buffer=0}=state;
  grace=grounded ? .09:Math.max(0,grace-dt);
  buffer=Math.max(0,buffer-dt);
  if(grace&&(held||buffer)){
    vy=385;grounded=false;grace=0;buffer=0;
  }
  x+=speed*dt;
  const before=y;
  const descending=vy<=0;
  vy-=(held&&vy>0?630:960)*dt;
  y=Math.max(0,y+vy*dt);
  grounded=y===0;
  if(grounded)vy=0;
  let safe=true;
  for(const {x:ox,w,h,kind} of obstacles){
    if(x+size-5<=ox||x+5>=ox+w)continue;
    if(kind==='pad'){
      if(grounded){vy=555;grounded=false;grace=0;}
      continue;
    }
    if(kind==='block'){
      if(before>=h-1&&y<=h&&descending){y=h;vy=0;grounded=true;}
      else if(y<h-3)safe=false;
      continue;
    }
    const count=Math.max(1,Math.round(w/24));
    const span=w/count;
    for(let i=0;i<count;i++){
      const left=ox+i*span;
      const lo=Math.max(left,x+8);
      const hi=Math.min(left+span,x+size-8);
      if(hi<=lo)continue;
      const near=Math.max(lo,Math.min(hi,left+span/2));
      const peak=h*(1-2*Math.abs(near-left-span/2)/span);
      if(y<peak-7)safe=false;
    }
  }
  return {x,y,vy,grounded,grace,buffer,safe};
}
export function mountDash(parent,view,onFinish,lastRun){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;canvas.className='dash';canvas.tabIndex=0;
  canvas.setAttribute('aria-label','Daily Dash obstacle course. Press Space, Up or tap to jump.');
  const start=document.createElement('button');start.type='button';start.textContent=lastRun?(lastRun.startsWith('Finish')?'Run again':'Retry level'):'Start run';
  parent.append(canvas,start);
  const ctx=canvas.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const named=view.obstacles.map(item=>typeof item==='number'?{x:item,kind:'spike',w:26,h:27}:item);
  let x=0,y=0,vy=0,angle=0,held=false,grounded=true,running=false,elapsed=0,last=0,grace=0,buffer=0;
  function paint(){
    const sky=ctx.createLinearGradient(0,0,0,height);
    sky.addColorStop(0,'#1b1641');sky.addColorStop(1,'#371951');
    ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
    ctx.strokeStyle='#ffffff18';ctx.lineWidth=1;
    for(let i=-(x*.28)%52;i<width;i+=52){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,height);ctx.stroke();}
    for(let i=32;i<height;i+=52){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(width,i);ctx.stroke();}
    ctx.fillStyle='#160f2b';ctx.fillRect(0,ground,width,height-ground);
    ctx.fillStyle='#bb9cff';ctx.fillRect(0,ground,width,3);
    for(const obstacle of named){
      const px=110+obstacle.x-x;
      if(px< -obstacle.w||px>width)continue;
      if(obstacle.kind==='block'){
        ctx.fillStyle='#6042a2';ctx.fillRect(px,ground-obstacle.h,obstacle.w,obstacle.h);
        ctx.strokeStyle='#d3baff';ctx.strokeRect(px+2,ground-obstacle.h+2,obstacle.w-4,obstacle.h-4);
      }else if(obstacle.kind==='pad'){
        ctx.fillStyle='#ffe16b';ctx.fillRect(px,ground-7,obstacle.w,7);
      }else{
        const count=Math.max(1,Math.round(obstacle.w/24));
        ctx.fillStyle='#ff8496';
        for(let i=0;i<count;i++){
          const left=px+i*obstacle.w/count;
          const span=obstacle.w/count;
          ctx.beginPath();ctx.moveTo(left,ground);ctx.lineTo(left+span/2,ground-obstacle.h);ctx.lineTo(left+span,ground);ctx.fill();
        }
      }
    }
    const finish=110+view.distance-x;
    ctx.fillStyle='#80ebc7';ctx.fillRect(finish,78,5,ground-78);
    ctx.save();ctx.translate(110+size/2,ground-y-size/2);ctx.rotate(reduced?0:angle);
    ctx.fillStyle='#f9c778';ctx.fillRect(-13,-13,size,size);
    ctx.lineWidth=2;ctx.strokeStyle='#fff4d8';ctx.strokeRect(-12,-12,24,24);
    ctx.fillStyle='#32254c';ctx.fillRect(0,-5,7,5);ctx.restore();
    const progress=Math.min(1,x/view.distance);
    ctx.fillStyle='#ffffff28';ctx.fillRect(width/2-110,16,220,6);
    ctx.fillStyle='#80ebc7';ctx.fillRect(width/2-110,16,220*progress,6);
    ctx.font='bold 14px system-ui';ctx.fillText(Math.floor(progress*100)+'%',width/2+120,23);
  }
  function step(dt){
    elapsed+=dt;
    const result=advanceDash({x,y,vy,grounded,grace,buffer},named,held,dt);
    ({x,y,vy,grounded,grace,buffer}=result);
    angle=grounded?Math.round(angle/(Math.PI/2))*Math.PI/2:angle+dt*5.5;
    return result.safe;
  }
  function frame(time){
    if(!canvas.isConnected||!running)return;
    let left=Math.min((time-last)/1000,.05);
    last=time;
    let safe=true;
    while(left>0&&safe){
      const dt=Math.min(left,1/120);left-=dt;safe=step(dt);
    }
    paint();
    if(!safe||x>=view.distance){
      running=false;held=false;start.disabled=false;
      start.textContent=safe?'Run again':'Retry level';
      onFinish({kind:'dash',progress:safe?100:Math.min(99,Math.floor(x/view.distance*100)),seconds:elapsed});
      return;
    }
    requestAnimationFrame(frame);
  }
  function press(){
    if(!running)return;
    held=true;buffer=.14;
  }
  canvas.onpointerdown=event=>{event.preventDefault();canvas.setPointerCapture(event.pointerId);press();};
  canvas.onpointerup=canvas.onpointercancel=canvas.onblur=()=>{held=false;};
  canvas.onkeydown=event=>{if(['Space','ArrowUp'].includes(event.code)){event.preventDefault();if(!event.repeat)press();}};
  canvas.onkeyup=event=>{if(['Space','ArrowUp'].includes(event.code))held=false;};
  start.onclick=()=>{
    x=0;y=0;vy=0;angle=0;elapsed=0;held=false;grounded=true;grace=0;buffer=0;
    running=true;last=performance.now();start.disabled=true;
    canvas.focus();requestAnimationFrame(frame);
  };
  paint();
}
