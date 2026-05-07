import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Global Stats (In-memory for this applet)
  let stats = {
    totalDownloads: 0,
    activeSessions: 0,
    lastUpdate: new Date().toISOString()
  };

  // API Routes
  app.get("/api/stats", (req, res) => {
    res.json(stats);
  });

  app.post("/api/track", (req, res) => {
    stats.totalDownloads += 1;
    stats.lastUpdate = new Date().toISOString();
    res.json({ success: true });
  });

  app.post("/api/admin/login", (req, res) => {
    const { passcode } = req.body;
    // Simple admin passcode for demo
    if (passcode === "admin123") {
      res.json({ success: true, token: "admin-token-mock-2026" });
    } else {
      res.status(401).json({ success: false, message: "Invalid passcode" });
    }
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
