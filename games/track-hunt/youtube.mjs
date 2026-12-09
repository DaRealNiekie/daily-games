export function videoId(input){
  if(typeof input!=='string') throw Error('Enter a YouTube video URL.');
  const raw=input.trim();
  if(/^[\w-]{11}$/.test(raw)) return raw;
  const url=URL.parse(raw);
  if(!url || !['https:','http:'].includes(url.protocol) || url.username || url.password) throw Error('Enter a valid YouTube video URL.');
  const [kind,part]=url.pathname.split('/').filter(Boolean);
  let id;
  if(url.hostname==='youtu.be') id=kind;
  if(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','www.youtube-nocookie.com'].includes(url.hostname)){
    if(kind==='watch') id=url.searchParams.get('v');
    if(['embed','shorts','live'].includes(kind)) id=part;
  }
  if(!id || !/^[\w-]{11}$/.test(id)) throw Error('A single YouTube video is required.');
  return id;
}
