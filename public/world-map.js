const svgNS='http://www.w3.org/2000/svg';
let mapData;

export function projectMapPaths(world){
  const {scale,translate}=world.transform;
  const arcs=world.arcs.map(arc=>{
    let x=0,y=0;
    return arc.map(([dx,dy])=>{
      x+=dx;y+=dy;
      return [(x*scale[0]+translate[0]+180)*2,(90-y*scale[1]-translate[1])*2];
    });
  });
  const width=720;
  function polygon(rings){
    let reference;
    const projected=rings.map(ring=>{
      const points=ring.flatMap((id,i)=>{
        const arc=id>=0?arcs[id]:[...arcs[~id]].reverse();
        return i?arc.slice(1):arc;
      });
      // Keep neighbouring longitudes adjacent at the date line.
      let previous=reference??points[0][0];
      const unwrapped=points.map(([x,y])=>{
        x+=width*Math.round((previous-x)/width);
        previous=x;
        return [x,y];
      });
      reference??=unwrapped[0][0];
      const first=unwrapped[0],last=unwrapped.at(-1);
      if(Math.abs(first[0]-last[0])>width/2){
        // A ring around the South Pole closes at the map edge.
        unwrapped.push([last[0],360],[first[0],360]);
      }
      return unwrapped;
    });
    const xs=projected[0].map(point=>point[0]);
    const shifts=[0];
    if(Math.min(...xs)<-.01)shifts.push(width);
    if(Math.max(...xs)>width+.01)shifts.push(-width);
    return shifts.map(shift=>projected.map(ring=>
      'M'+ring.map(([x,y])=>(x+shift).toFixed(1)+','+y.toFixed(1)).join('L')+'Z'
    ).join('')).join('');
  }
  return world.objects.countries.geometries.map(country=>({
    name:country.properties.name,
    shape:(country.type==='Polygon'?[country.arcs]:country.arcs).map(polygon).join('')
  }));
}
export async function mountWorldMap(parent,view,onSelect){
  const svg=document.createElementNS(svgNS,'svg');
  svg.setAttribute('viewBox','0 0 720 360');
  svg.setAttribute('overflow','hidden');
  svg.setAttribute('role','group');
  svg.setAttribute('aria-label','World map. Use the country input for small countries or keyboard navigation.');
  svg.classList.add('world-map');
  if(!onSelect)svg.classList.add('read-only-map');
  parent.append(svg);
  try{
    mapData??=fetch('/media/border-route/world.json').then(response=>{
      if(!response.ok)throw Error('World map could not load.');
      return response.json();
    }).then(projectMapPaths).catch(error=>{mapData=undefined;throw error;});
    let startPath;
    for(const {name:mapName,shape} of await mapData){
      const name=view.countryLabels?.[mapName]??mapName;
      const path=document.createElementNS(svgNS,'path');
      path.setAttribute('d',shape);
      path.setAttribute('fill-rule','evenodd');
      const mark=view.pin?.name===name?view.pin.mark:view.states.findLast(item=>item.name===name)?.mark;
      if(name===view.start){path.classList.add('map-start');startPath=path;}
      if(name===view.target) path.classList.add('map-target');
      if(mark)path.classList.add(mark);
      if(onSelect)path.addEventListener('click',()=>onSelect(name));
      svg.append(path);
    }
    const toolbar=document.createElement('div');toolbar.className='controls map-toolbar';
    for(const [text,zoom] of [['Zoom to start',true],['Show world',false]]){
      const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent=text;
      button.onclick=()=>{
        if(!zoom||!startPath){svg.setAttribute('viewBox','0 0 720 360');return;}
        const box=startPath.getBBox();
        const x=Math.max(0,Math.min(540,box.x+box.width/2-90));
        const y=Math.max(0,Math.min(270,box.y+box.height/2-45));
        svg.setAttribute('viewBox',x+' '+y+' 180 90');
      };
      toolbar.append(button);
    }
    svg.after(toolbar);
  }catch(error){
    const text=document.createElement('p');text.textContent=error.message+' You can still enter a country below.';svg.replaceWith(text);
  }
}
