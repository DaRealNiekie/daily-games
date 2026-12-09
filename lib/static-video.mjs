import {createReadStream,statSync} from 'node:fs';

export function serveVideo(req,res,path){
  const size=statSync(path).size;
  const headers={'Content-Type':'video/mp4','Accept-Ranges':'bytes','Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff'};
  let start=0,end=size-1;
  const range=req.headers.range;
  if(range){
    const digits=/^bytes=(\d*)-(\d*)$/.exec(range);
    if(digits?.[1]){start=Number(digits[1]);if(digits[2])end=Math.min(end,Number(digits[2]));}
    else if(digits?.[2])start=Math.max(0,size-Number(digits[2]));
    else start=size;
    if(!Number.isSafeInteger(start)||start>end||start>=size){
      res.writeHead(416,{'Content-Range':'bytes */'+size});
      res.end();return;
    }
    headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
  }
  headers['Content-Length']=end-start+1;
  res.writeHead(range?206:200,headers);
  const stream=createReadStream(path,{start,end});
  stream.on('error',()=>res.destroy());
  res.on('close',()=>stream.destroy());
  stream.pipe(res);
}
