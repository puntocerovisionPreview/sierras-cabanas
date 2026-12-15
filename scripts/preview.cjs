const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.jpg':'image/jpeg', '.png':'image/png', '.webp':'image/webp', '.woff2':'font/woff2', '.mp4':'video/mp4' };
const port = Number(process.env.PORT || 4173);
const backendPort = Number(process.env.BACKEND_PORT || 4174);
const php = process.env.PHP_BINARY || (process.platform === 'win32' ? path.join(root,'.tools/php/php.exe') : 'php');
const phpArgs = process.platform === 'win32' ? ['-n','-d',`extension_dir=${path.join(root,'.tools/php/ext')}`,'-d','extension=pdo_sqlite','-d','extension=pdo_mysql'] : [];
const backend = spawn(php,[...phpArgs,'-S',`127.0.0.1:${backendPort}`,'-t',root,path.join(root,'scripts/router.php')],{cwd:root,windowsHide:true,stdio:['ignore','ignore','pipe'],env:{...process.env}});
backend.stderr.on('data',data=>process.stderr.write(data));
backend.on('error',e=>console.error('No se pudo iniciar PHP:',e.message));
process.on('exit',()=>backend.kill());
process.on('SIGTERM',()=>{backend.kill();process.exit()});
http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { res.writeHead(400).end(); return; }
  if (pathname === '/api/index.php') {
    const upstream=http.request({hostname:'127.0.0.1',port:backendPort,path:req.url,method:req.method,headers:req.headers},r=>{res.writeHead(r.statusCode,r.headers);r.pipe(res)});
    upstream.on('error',()=>{res.writeHead(503,{'Content-Type':'application/json'}).end(JSON.stringify({error:'La disponibilidad no está disponible en este momento.'}))});req.pipe(upstream);return;
  }
  if (pathname === '/gestion') {res.writeHead(302,{Location:'/gestion/'}).end();return;}
  if (pathname === '/gestion/') pathname='/gestion/index.html';
  if (pathname === '/') pathname = '/index.html';
  if (!['/index.html','/gestion/index.html'].includes(pathname) && !pathname.startsWith('/assets/')) { res.writeHead(404).end(); return; }
  const file = path.resolve(root, '.' + pathname);
  const assetRoot=path.join(root,'assets')+path.sep;
  const pageFiles=[path.join(root,'index.html'),path.join(root,'gestion','index.html')];
  if (!file.startsWith(assetRoot) && !pageFiles.includes(file)) { res.writeHead(404).end(); return; }
  if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
  fs.stat(file, (error, stat) => {
    if (error || !stat.isFile()) { res.writeHead(404).end(); return; }
    const headers = { 'Content-Type':types[path.extname(file)] || 'application/octet-stream', 'Accept-Ranges':'bytes', 'Cache-Control':'no-cache', 'X-Content-Type-Options':'nosniff' };
    let start = 0, end = stat.size - 1, status = 200;
    if (req.headers.range) {
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
      if (!range) { res.writeHead(416, {'Content-Range':`bytes */${stat.size}`}).end(); return; }
      start = Number(range[1]); end = range[2] ? Math.min(Number(range[2]), end) : end; status = 206;
      if (start > end || start >= stat.size) { res.writeHead(416, {'Content-Range':`bytes */${stat.size}`}).end(); return; }
      headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
    }
    headers['Content-Length'] = end - start + 1;
    res.writeHead(status, headers);
    if (req.method === 'HEAD') res.end(); else fs.createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
  });
}).listen(port, '127.0.0.1', () => console.log(`Sierras Cabañas: http://127.0.0.1:${port}`));
