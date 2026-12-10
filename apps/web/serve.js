import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,extname,sep} from 'node:path';
const root=fileURLToPath(new URL('../../',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
createServer(async(req,res)=>{
 try{
  const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const relative=path==='/'?'apps/web/index.html':path.slice(1);
  const file=resolve(root,relative);
  if(!file.startsWith(resolve(root)+sep)||!['apps/web/','packages/'].some(p=>file.startsWith(resolve(root,p)+sep))||!types[extname(file)]){res.writeHead(404);res.end('Not found');return;}
  const bytes=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]});res.end(bytes);
 }catch{if(!res.headersSent)res.writeHead(404);res.end();}
}).listen(8080,'127.0.0.1',()=>console.log('Combat Lab: http://127.0.0.1:8080'));
