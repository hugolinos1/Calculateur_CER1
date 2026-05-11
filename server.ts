import express from 'express';
import cors from 'cors';
import axios from 'axios';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json({ limit: '50mb' }));
  app.use(express.raw({ 
    type: (req) => req.headers['content-type']?.startsWith('application/pdf'), 
    limit: '100mb' 
  }));

  // API Proxy for JULES APIs (Bypasses CORS)
  app.post('/api/jules-proxy', async (req, res) => {
    const targetUrl = req.query.url as string;
    const apiKey = (req.headers['x-api-key'] || req.headers['X-API-KEY']) as string;
    const authHeader = req.headers['authorization'] as string;

    console.log(`[JulesProxy] Request for: ${targetUrl}`);

    if (!targetUrl) {
      return res.status(400).json({ error: 'Missing target URL' });
    }

    try {
      const response = await axios({
        method: 'POST',
        url: targetUrl,
        data: req.body,
        headers: {
          'Content-Type': 'application/json',
          ...(authHeader ? { 'Authorization': authHeader } : {}),
          ...(apiKey ? { 'x-api-key': apiKey } : {})
        },
        timeout: 300000 // 5 minutes timeout
      });
      console.log(`[JulesProxy] Success: ${targetUrl} (${response.status})`);
      res.status(response.status).send(response.data);
    } catch (error: any) {
      const status = error.response?.status || 500;
      const message = error.response?.data?.message || error.message;
      console.error(`[JulesProxy] Error: ${targetUrl} (${status}):`, message);
      res.status(status).json({ 
        error: 'Jules Proxy Request Failed', 
        details: error.response?.data || error.message 
      });
    }
  });

  // API Proxy for S3 Upload (Bypasses CORS)
  app.put('/api/proxy-s3', async (req, res) => {
    const uploadUrl = req.query.url as string;
    
    if (!uploadUrl) {
      return res.status(400).json({ error: 'Missing S3 upload URL' });
    }

    console.log('[S3Proxy] Uploading to S3...');
    
    try {
      const response = await axios.put(uploadUrl, req.body, {
        headers: {
          'Content-Type': 'application/pdf'
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        timeout: 60000 // 60 seconds
      });
      
      console.log(`[S3Proxy] Success: ${response.status}`);
      res.status(response.status).send(response.data);
    } catch (error: any) {
      console.error('[S3Proxy] Error:', error.response?.status || error.message);
      res.status(error.response?.status || 500).json({ 
        error: 'S3 Proxy Upload Failed', 
        details: error.response?.data || error.message 
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
