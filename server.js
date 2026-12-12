import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const indexPath = path.join(__dirname, 'index.html');

// Serve structured GIS and project data with explicit UTF-8 JSON / GeoJSON MIME types
app.use(
  '/data',
  express.static(path.join(__dirname, 'data'), {
    fallthrough: false,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.geojson')) {
        res.setHeader('Content-Type', 'application/geo+json; charset=utf-8');
      } else if (filePath.endsWith('.json')) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
      }
      res.setHeader('Cache-Control', 'no-cache');
    },
  })
);

// Serve frontend ES modules and stylesheets
app.use(
  '/src',
  express.static(path.join(__dirname, 'src'), {
    fallthrough: false,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.js')) {
        res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
      } else if (filePath.endsWith('.css')) {
        res.setHeader('Content-Type', 'text/css; charset=utf-8');
      }
      res.setHeader('Cache-Control', 'no-cache');
    },
  })
);

// Serve public static assets if present
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (_req, res) => {
  res.sendFile(indexPath);
});

app.get('/index.html', (_req, res) => {
  res.sendFile(indexPath);
});

// Explicit error handler so missing /data or /src assets return 404 instead of HTML
app.use((err, req, res, next) => {
  if (err && err.status === 404) {
    res.status(404).json({ error: 'Not found', path: req.originalUrl });
    return;
  }
  next(err);
});

app.use((_req, res) => {
  res.sendFile(indexPath);
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
