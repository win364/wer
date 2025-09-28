// Predictor Server - отдельный сервер для предсказателя
// Работает с основной игрой на https://1win-lifw.vercel.app/mines

const http = require('http');
const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch');

const PORT = process.env.PORT || 3001;
const ROOT = process.cwd();
const MAIN_GAME_URL = process.env.MAIN_GAME_URL || 'https://1win-lifw.vercel.app';

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  if (Buffer.isBuffer(body) || typeof body === 'string') return res.end(body);
  if (body == null) return res.end();
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

function contentType(filePath) {
  const m = new Map([
    ['.html', 'text/html; charset=utf-8'],
    ['.js', 'application/javascript; charset=utf-8'],
    ['.css', 'text/css; charset=utf-8'],
    ['.json', 'application/json; charset=utf-8'],
    ['.svg', 'image/svg+xml'],
    ['.png', 'image/png'],
    ['.webp', 'image/webp'],
    ['.jpg', 'image/jpeg'],
    ['.jpeg', 'image/jpeg'],
    ['.gif', 'image/gif'],
    ['.woff2', 'font/woff2'],
    ['.mp3', 'audio/mpeg'],
  ]);
  const ext = path.extname(filePath).toLowerCase();
  return m.get(ext) || 'application/octet-stream';
}

// CORS headers for all responses
function setCORSHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Cache-Control, X-User-ID, Authorization, Accept, Origin, X-Requested-With');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Max-Age', '86400');
}

// Proxy API calls to main game
async function proxyToMainGame(req, res, endpoint) {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const playerId = url.searchParams.get('playerId');
    
    if (!playerId) {
      return send(res, 400, { error: 'Player ID required. Use ?playerId=user_xxx' }, { 'Content-Type': 'application/json' });
    }

    // Forward request to main game
    const mainGameUrl = `${MAIN_GAME_URL}${endpoint}?playerId=${encodeURIComponent(playerId)}`;
    
    console.log(`🔄 Proxying request to: ${mainGameUrl}`);
    
    const response = await fetch(mainGameUrl, {
      method: req.method,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': req.headers['user-agent'] || 'Predictor/1.0',
        'Cookie': req.headers.cookie || ''
      }
    });

    console.log(`📡 Response status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Main game API error: ${response.status} - ${errorText}`);
      return send(res, response.status, { error: `Main game API error: ${response.status}` }, { 'Content-Type': 'application/json' });
    }

    const data = await response.json();
    console.log(`✅ API data received:`, data);
    
    setCORSHeaders(res);
    return send(res, 200, data, { 'Content-Type': 'application/json' });
  } catch (error) {
    console.error('❌ Proxy error:', error);
    return send(res, 500, { error: 'Proxy error: ' + error.message }, { 'Content-Type': 'application/json' });
  }
}

// Handle predictor API
async function handlePredictorApi(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname;
  const method = req.method;

  setCORSHeaders(res);

  if (method === 'OPTIONS') {
    return send(res, 204, '');
  }

  // Special endpoint for user data
  if (path === '/api/user' && method === 'GET') {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const playerId = url.searchParams.get('playerId');
    
    if (!playerId) {
      return send(res, 400, { error: 'Player ID required. Use ?playerId=user_xxx' }, { 'Content-Type': 'application/json' });
    }

    try {
      // Get user data from main game
      const userResponse = await fetch(`${MAIN_GAME_URL}/mines/user?playerId=${encodeURIComponent(playerId)}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'User-Agent': 'Predictor/1.0'
        }
      });

      if (!userResponse.ok) {
        return send(res, userResponse.status, { error: 'Failed to get user data' }, { 'Content-Type': 'application/json' });
      }

      const userData = await userResponse.json();
      console.log(`👤 User data for ${playerId}:`, userData);
      
      setCORSHeaders(res);
      return send(res, 200, userData, { 'Content-Type': 'application/json' });
    } catch (error) {
      console.error('❌ User data error:', error);
      return send(res, 500, { error: 'User data error: ' + error.message }, { 'Content-Type': 'application/json' });
    }
  }

  // Proxy all other API calls to main game
  if (path.startsWith('/api/')) {
    const endpoint = path.replace('/api', '');
    return await proxyToMainGame(req, res, endpoint);
  }

  return send(res, 404, { error: 'Not found' }, { 'Content-Type': 'application/json' });
}

const server = http.createServer(async (req, res) => {
  try {
    const urlPath = req.url || '/';

    // Handle test page
    if (urlPath === '/test-api.html') {
      const testPath = path.join(ROOT, 'test-api.html');
      if (fs.existsSync(testPath)) {
        const html = fs.readFileSync(testPath, 'utf8');
        setCORSHeaders(res);
        return send(res, 200, html, { 'Content-Type': 'text/html; charset=utf-8' });
      }
      return send(res, 404, 'Test page not found', { 'Content-Type': 'text/plain' });
    }

    // Handle root path - serve predictor HTML
    if (urlPath === '/' || urlPath === '/predictor.html') {
      const predictorPath = path.join(ROOT, 'predictor.html');
      if (fs.existsSync(predictorPath)) {
        let html = fs.readFileSync(predictorPath, 'utf8');
        
        // Inject configuration for main game
        const configScript = `
          <script>
            window.PREDICTOR_CONFIG = {
              mainGameUrl: '${MAIN_GAME_URL}',
              apiUrl: '${MAIN_GAME_URL}/mines',
              predictorApiUrl: '/api'
            };
            
            // Override fetch to use main game API
            const originalFetch = window.fetch;
            window.fetch = function(url, options = {}) {
              // If it's a predictor API call, proxy it
              if (url.startsWith('/predictor-api/')) {
                const newUrl = url.replace('/predictor-api', '/api');
                return originalFetch(newUrl, options);
              }
              // If it's a mines API call, use main game
              if (url.startsWith('/mines/')) {
                const newUrl = '${MAIN_GAME_URL}' + url;
                return originalFetch(newUrl, options);
              }
              return originalFetch(url, options);
            };
          </script>
        `;
        
        html = html.replace('</head>', configScript + '</head>');
        
        setCORSHeaders(res);
        return send(res, 200, html, { 
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        });
      }
      return send(res, 404, 'Predictor not found', { 'Content-Type': 'text/plain' });
    }

    // Handle API calls
    if (urlPath.startsWith('/api/')) {
      return await handlePredictorApi(req, res);
    }

    // Handle static files
    if (urlPath.startsWith('/static/') || urlPath === '/favicon.svg' || urlPath === '/manifest.json') {
      // Serve local static files first
      const filePath = path.join(ROOT, urlPath.replace(/^\//, ''));
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath);
        const ct = contentType(filePath);
        setCORSHeaders(res);
        return send(res, 200, content, { 'Content-Type': ct });
      }
      
      // Fallback to main game
      try {
        const mainGameUrl = `${MAIN_GAME_URL}${urlPath}`;
        const response = await fetch(mainGameUrl);
        
        if (response.ok) {
          const content = await response.buffer();
          const ext = path.extname(urlPath);
          const contentType = {
            '.js': 'application/javascript',
            '.css': 'text/css',
            '.svg': 'image/svg+xml',
            '.png': 'image/png',
            '.webp': 'image/webp',
            '.woff2': 'font/woff2',
            '.woff': 'font/woff',
            '.mp3': 'audio/mpeg',
            '.json': 'application/json'
          }[ext] || 'application/octet-stream';
          
          setCORSHeaders(res);
          return send(res, 200, content, { 'Content-Type': contentType });
        }
      } catch (error) {
        console.log('Failed to fetch from main game:', error.message);
      }
      
      return send(res, 404, 'File not found');
    }

    // Default 404
    return send(res, 404, 'Not found', { 'Content-Type': 'text/plain' });

  } catch (error) {
    console.error('[predictor-server] Error:', error);
    if (!res.headersSent) {
      return send(res, 500, 'Internal Server Error');
    }
  }
});

// For Vercel deployment
module.exports = server;

// Start server locally if not in Vercel environment
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  server.listen(PORT, () => {
    console.log(`🔮 Predictor Server running on http://localhost:${PORT}`);
    console.log(`🎮 Main Game: ${MAIN_GAME_URL}/mines`);
    console.log(`🔗 Predictor: http://localhost:${PORT}/`);
  });
}