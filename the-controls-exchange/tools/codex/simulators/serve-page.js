// Serves one built page to the browser tests from a local port. Chromium can drop localStorage of file:// pages when several tests run at once; the live site is served too.
const http=require('http'),fs=require('fs');
module.exports=file=>new Promise(ready=>{const server=http.createServer((q,r)=>{if(q.url==='/favicon.ico'){r.writeHead(204);return r.end();}r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});fs.createReadStream(file).pipe(r);});server.unref();server.listen(0,'127.0.0.1',()=>ready('http://127.0.0.1:'+server.address().port+'/'));});
