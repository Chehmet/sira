import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = resolve(fileURLToPath(new URL('../docs/', import.meta.url)));
const types = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.mp4':'video/mp4','.vtt':'text/vtt; charset=utf-8' };
function sendVideo(request, response, body, headers) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range ?? '');
  headers['Accept-Ranges'] = 'bytes';
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, body.length - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), body.length - 1) : body.length - 1;
    if (start > end) {
      return response.writeHead(416, { ...headers, 'Content-Range': 'bytes */' + body.length }).end();
    }
    const chunk = body.subarray(start, end + 1);
    return response.writeHead(206, {
      ...headers,
      'Content-Range': 'bytes ' + start + '-' + end + '/' + body.length,
      'Content-Length': chunk.length
    }).end(chunk);
  }
  return response.writeHead(200, { ...headers, 'Content-Length': body.length }).end(body);
}

export function serve(port=4188) {
  return createServer(async (request,response)=>{
    try {
      const url = new URL(request.url,'http://127.0.0.1');
      const path = decodeURIComponent(url.pathname).replace(/^\/sira(?=\/)/,'');
      const file = resolve(root,'.'+(path.endsWith('/')?path+'index.html':path));
      if (!file.startsWith(root+sep)||!types[extname(file)]) return response.writeHead(404).end('Not found');
      const body = await readFile(file);
      const headers = {'Content-Type':types[extname(file)],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
      if (extname(file) === '.mp4') return sendVideo(request, response, body, headers);
      response.writeHead(200, headers);
      response.end(body);
    } catch {
      response.writeHead(404).end('Not found');
    }
  }).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/sira/'));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)serve(Number(process.argv[2]||4188));

