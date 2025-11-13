import express from 'express';
import cors from 'cors';

const app = express();
const port = process.env.PORT || 8080;

// --- MIDDLEWARE ---
app.use(express.json());
app.use(cors());

// --- API MIDDLEWARE for logging and headers on all /api* routes ---
// This will apply to /api/health, /api/openai-proxy, etc.
app.use('/api', (req, res, next) => {
  // 1. Log every request
  console.log('[API]', req.method, req.path);
  
  // 2. Set cache-control headers to prevent caching of API responses
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  
  next();
});


// --- SHARED HANDLER for all proxy requests ---
const proxyHandler = (req, res) => {
  const task = req.body?.task;
  console.log(`[API Proxy] Handling task: "${task || 'unknown'}"`);
  console.log('[API BODY]', JSON.stringify(req.body, null, 2));

  // Respect the DRY_RUN environment variable
  if (process.env.DRY_RUN === 'true') {
    console.log('[API] DRY_RUN is enabled. Skipping actual LLM call.');
    return res.status(200).json({ ok: true, dryRun: true, message: 'Dry run successful.' });
  }

  // TODO: Implement the actual OpenAI (or other LLM) API call here.
  console.log('[API] DRY_RUN is false. In a real scenario, an LLM call would be made here.');
  res.status(200).json({ ok: true, received: true, message: 'Request received by proxy.' });
};


// --- ROUTES ---

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    ok: true,
    vendor: process.env.LLM_VENDOR || 'unknown',
  });
});

// The UI calls this single endpoint for all LLM tasks.
app.post('/api/openai-proxy', proxyHandler);


// --- SERVER STARTUP ---
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
  console.log('Environment variables:');
  console.log(`  - PORT: ${port}`);
  console.log(`  - LLM_VENDOR: ${process.env.LLM_VENDOR || 'Not Set'}`);
  console.log(`  - DRY_RUN: ${process.env.DRY_RUN || 'Not Set'}`);
});