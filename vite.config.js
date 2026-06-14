import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import { pathToFileURL } from 'url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'api-middleware',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          if (req.url.startsWith('/api')) {
            try {
              // Parse URL query parameters
              const reqUrl = new URL(req.url, `http://${req.headers.host}`);
              const query = {};
              reqUrl.searchParams.forEach((val, key) => {
                query[key] = val;
              });

              // Extract api name, e.g., /api/auth -> auth
              const apiPath = reqUrl.pathname.split('?')[0];
              const apiName = apiPath.replace(/^\/api\//, '');
              
              // Resolve filename in api folder
              const apiFile = path.resolve(process.cwd(), 'api', `${apiName}.js`);
              
              if (fs.existsSync(apiFile)) {
                // Read request body for POST/PUT requests
                let body = '';
                await new Promise((resolve) => {
                  req.on('data', chunk => {
                    body += chunk;
                  });
                  req.on('end', () => {
                    resolve();
                  });
                });

                let parsedBody = {};
                if (body) {
                  try {
                    parsedBody = JSON.parse(body);
                  } catch (e) {
                    parsedBody = body;
                  }
                }

                // Create mock Vercel req and res
                const mockReq = {
                  method: req.method,
                  url: req.url,
                  query,
                  body: parsedBody,
                  headers: req.headers
                };

                const mockRes = {
                  statusCode: 200,
                  headers: {},
                  status(code) {
                    this.statusCode = code;
                    return this;
                  },
                  setHeader(name, val) {
                    this.headers[name] = val;
                    return this;
                  },
                  json(data) {
                    res.statusCode = this.statusCode;
                    res.setHeader('Content-Type', 'application/json');
                    res.setHeader('Access-Control-Allow-Origin', '*');
                    res.end(JSON.stringify(data));
                  },
                  send(data) {
                    res.statusCode = this.statusCode;
                    res.end(data);
                  }
                };

                // Dynamic import of the handler with timestamp to bypass ES cache
                const fileUrl = pathToFileURL(apiFile).href;
                const modulePath = `${fileUrl}?t=${Date.now()}`;
                const { default: handler } = await import(modulePath);
                await handler(mockReq, mockRes);
                return;
              }
            } catch (err) {
              console.error('API Local Server Error:', err);
              res.statusCode = 500;
              res.end(JSON.stringify({ error: err.message }));
              return;
            }
          }
          next();
        });
      }
    }
  ],
})
