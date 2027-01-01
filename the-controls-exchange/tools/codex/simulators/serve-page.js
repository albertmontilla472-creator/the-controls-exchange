// Serves one built page, and the icons beside it, to the browser tests from a local port. Chromium can drop localStorage of file:// pages when several tests run at once; the live site is served too.
const http=require('http'),fs=require('fs'),path=require('path');
module.exports=file=>new Promise(ready=>{const server=http.createServer((q,r)=>{
 if(q.url==='/favicon.ico'){r.writeHead(204);return r.end();}
 const icon=/^\/(icons\/[\w-]+\.webp)(\?|$)/.exec(q.url);if(icon){const at=path.join(path.dirname(file),icon[1]);if(!fs.existsSync(at)){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':'image/webp'});return fs.createReadStream(at).pipe(r);}
 r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});fs.createReadStream(file).pipe(r);});server.unref();server.listen(0,'127.0.0.1',()=>ready('http://127.0.0.1:'+server.address().port+'/'));});
