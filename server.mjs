import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { once } from 'node:events';

const root = path.dirname(fileURLToPath(import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

function serveFile(req, res) {
  let requested;
  try {
    requested = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (requested.includes('\0')) throw new Error();
  } catch {
    res.writeHead(400).end();
    return;
  }
  if (requested === '/episodes.json') {
    fs.readdir(path.join(root,'episodes'),(error,files)=>{
      if(error){ res.writeHead(500).end(); return; }
      res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});
      res.end(JSON.stringify(files.filter(f=>f.endsWith('.json')).map(f=>'episodes/'+f)));
    });
    return;
  }
  const target = path.resolve(root, `.${requested === '/' ? '/index.html' : requested}`);
  if (!target.startsWith(root + path.sep) && target !== path.join(root, 'index.html')) {
    res.writeHead(403).end();
    return;
  }
  fs.readFile(target, (error, data) => {
    if (error) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(target)] || 'application/octet-stream' });
    res.end(data);
  });
}

export async function startServer(port = 0) {
  const server = http.createServer(serveFile);
  server.listen(port, '127.0.0.1');
  await once(server, 'listening');
  return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = await startServer(Number(process.env.PORT || 4173));
  console.log(`Preview: http://127.0.0.1:${server.address().port}`);
}
