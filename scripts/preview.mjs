import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
const port=Number(process.env.PORT??4197);
createServer((req,res)=>{
 if(req.url==='/'||req.url==='/index.html'){res.setHeader('content-type','text/html; charset=utf-8');res.end(html);}
 else {res.statusCode=404;res.end();}
}).listen(port,'0.0.0.0',()=>console.log('Preview: http://localhost:'+port));
