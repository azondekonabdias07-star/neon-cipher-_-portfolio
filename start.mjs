import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const viteBin = path.join(__dirname, 'node_modules', 'vite', 'bin', 'vite.js');
const distDir = path.join(__dirname, 'dist');
const distIndex = path.join(distDir, 'index.html');
const PORT = Number(process.env.PORT || 3000);

function openBrowser(url) {
  try {
    if (process.platform === 'win32') {
      spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
    } else if (process.platform === 'darwin') {
      spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
    } else {
      spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
    }
  } catch {
    // Ignorer si aucun navigateur graphique n'est détecté
  }
}

function serveOfflineDist() {
  const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
  };

  const server = http.createServer((req, res) => {
    const rawUrl = (req.url || '/').split('?')[0];
    let safePath = decodeURIComponent(rawUrl);
    if (safePath === '/') safePath = '/index.html';

    let filePath = path.normalize(path.join(distDir, safePath));
    if (!filePath.startsWith(distDir)) {
      res.writeHead(403);
      res.end('Accès refusé');
      return;
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = distIndex;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[ext] || 'application/octet-stream';

    if (ext === '.mp4' || ext === '.webm') {
      const stat = fs.statSync(filePath);
      const range = req.headers.range;
      if (range) {
        const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
        const start = parseInt(startStr, 10);
        const end = endStr ? parseInt(endStr, 10) : stat.size - 1;
        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
          'Content-Type': contentType,
        });
        fs.createReadStream(filePath, { start, end }).pipe(res);
        return;
      }
      res.writeHead(200, {
        'Content-Length': stat.size,
        'Accept-Ranges': 'bytes',
        'Content-Type': contentType,
      });
      fs.createReadStream(filePath).pipe(res);
      return;
    }

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end('Erreur serveur locale');
        return;
      }
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    const url = `http://localhost:${PORT}`;
    console.log(`\n  Portfolio prêt hors ligne : ${url}\n`);
    openBrowser(url);
  });

  process.on('SIGINT', () => server.close(() => process.exit(0)));
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
}

if (fs.existsSync(viteBin)) {
  const server = spawn(
    process.execPath,
    [viteBin, `--port=${PORT}`, '--host=0.0.0.0', '--open'],
    {
      cwd: __dirname,
      stdio: 'inherit',
    }
  );

  process.on('SIGINT', () => server.kill('SIGINT'));
  process.on('SIGTERM', () => server.kill('SIGTERM'));

  server.on('exit', (code) => {
    process.exit(code ?? 0);
  });
} else if (fs.existsSync(distIndex)) {
  serveOfflineDist();
} else {
  console.log('Dépendances absentes : installation via npm install...');
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const install = spawnSync(npmCmd, ['install'], {
    cwd: __dirname,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  if (install.status !== 0 || !fs.existsSync(viteBin)) {
    process.exit(install.status ?? 1);
  }

  const server = spawn(
    process.execPath,
    [viteBin, `--port=${PORT}`, '--host=0.0.0.0', '--open'],
    {
      cwd: __dirname,
      stdio: 'inherit',
    }
  );

  process.on('SIGINT', () => server.kill('SIGINT'));
  process.on('SIGTERM', () => server.kill('SIGTERM'));

  server.on('exit', (code) => {
    process.exit(code ?? 0);
  });
}
