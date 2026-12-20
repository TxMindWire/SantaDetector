const http = require('http');
const https = require('https');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

// Certyfikat: własny (SSL_KEY / SSL_CERT albo certs/key.pem + certs/cert.pem)
// lub wygenerowany automatycznie przy pierwszym starcie (wymaga openssl).
const KEY_PATH = process.env.SSL_KEY || path.join(__dirname, 'certs', 'key.pem');
const CERT_PATH = process.env.SSL_CERT || path.join(__dirname, 'certs', 'cert.pem');

// Czas dolotu Mikołaja w minutach: --minutes=12, --minutes 12 albo MINUTES=12 (domyślnie 8)
function readMinutes() {
  const argv = process.argv.slice(2);
  let raw = process.env.MINUTES;
  const i = argv.findIndex((a) => a === '--minutes' || a.startsWith('--minutes='));
  if (i !== -1) raw = argv[i].includes('=') ? argv[i].split('=')[1] : argv[i + 1];
  if (raw === undefined || raw === '') return 8;
  const minutes = parseFloat(String(raw).replace(',', '.'));
  if (!Number.isFinite(minutes) || minutes <= 0) {
    console.warn(`Nieprawidłowy czas "${raw}" – używam domyślnych 8 minut.`);
    return 8;
  }
  return minutes;
}
const ARRIVAL_MINUTES = readMinutes();

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
};

function handler(req, res) {
  // Query string (np. ?now) jest obsługiwany po stronie przeglądarki
  const { pathname } = new URL(req.url, `http://${req.headers.host}`);

  // Ustawienia dla klienta
  if (pathname === '/config.json') {
    res.writeHead(200, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ arrivalMinutes: ARRIVAL_MINUTES }));
  }

  const requested = pathname === '/' ? '/index.html' : decodeURIComponent(pathname);
  const filePath = path.normalize(path.join(PUBLIC_DIR, requested));

  // Ochrona przed wyjściem poza katalog public
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Nie znaleziono');
    }
    const type = MIME[path.extname(filePath)] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type });
    res.end(data);
  });
}

function lanAddresses() {
  return Object.values(os.networkInterfaces())
    .flat()
    .filter((i) => i && i.family === 'IPv4' && !i.internal)
    .map((i) => i.address);
}

function ensureCert() {
  if (fs.existsSync(KEY_PATH) && fs.existsSync(CERT_PATH)) return true;
  try {
    fs.mkdirSync(path.dirname(KEY_PATH), { recursive: true });
    fs.mkdirSync(path.dirname(CERT_PATH), { recursive: true });
    const san = ['DNS:localhost', 'IP:127.0.0.1', ...lanAddresses().map((ip) => `IP:${ip}`)].join(',');
    execFileSync(
      'openssl',
      ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', KEY_PATH, '-out', CERT_PATH,
       '-days', '365', '-subj', '/CN=localhost', '-addext', `subjectAltName=${san}`],
      { stdio: 'ignore' }
    );
    console.log(`Wygenerowano certyfikat samopodpisany: ${CERT_PATH}`);
    return true;
  } catch (e) {
    console.warn('Nie udało się wygenerować certyfikatu (brak openssl?):', e.message);
    return false;
  }
}

const useHttps = !process.env.HTTP_ONLY && ensureCert();
const server = useHttps
  ? https.createServer({ key: fs.readFileSync(KEY_PATH), cert: fs.readFileSync(CERT_PATH) }, handler)
  : http.createServer(handler);

server.listen(PORT, () => {
  const scheme = useHttps ? 'https' : 'http';
  console.log(`Radar Mikołaja (${scheme.toUpperCase()}), czas dolotu: ${ARRIVAL_MINUTES} min`);
  console.log(`  ${scheme}://localhost:${PORT}   (tryb live: ?now)`);
  lanAddresses().forEach((ip) => console.log(`  ${scheme}://${ip}:${PORT}`));
  if (useHttps) console.log('Certyfikat jest samopodpisany: przeglądarka zapyta o zgodę.');
  else console.log('UWAGA: HTTP – kompas na telefonie nie zadziała poza localhost.');
});
