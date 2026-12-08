// Local stand-in for the Worker: node server/dev.mjs [port] [db file]  (default 8787, in-memory data)
// Then build the game against it: LEVELS_API=http://localhost:8787 node scripts/build_targets.js itchio
import {createServer} from 'node:http';
import worker from './worker.js';
import {sqliteEnv} from './d1-sqlite.mjs';

const {env} = sqliteEnv(process.argv[3]);
const port = Number(process.argv[2]) || 8787;
createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? undefined : Buffer.concat(chunks);
  const request = new Request(`http://localhost:${port}${req.url}`, {method: req.method, headers: req.headers, body});
  Object.defineProperty(request, 'cf', {value: {country: 'KR'}}); // Cloudflare fills this in production
  const response = await worker.fetch(request, env);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(port, () => console.log(`gearix levels dev server on http://localhost:${port}`));
