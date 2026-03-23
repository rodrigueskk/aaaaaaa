import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "100kb" }));
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });
  const requestBuckets = new Map<string, { count: number; start: number }>();
  app.use((req, res, next) => {
    const ip = req.ip || "unknown";
    const now = Date.now();
    const bucket = requestBuckets.get(ip) || { count: 0, start: now };
    if (now - bucket.start > 60_000) {
      bucket.count = 0;
      bucket.start = now;
    }
    bucket.count += 1;
    requestBuckets.set(ip, bucket);
    if (bucket.count > 120) {
      return res.status(429).json({ error: "Muitas requisições. Tente novamente em instantes." });
    }
    next();
  });

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
