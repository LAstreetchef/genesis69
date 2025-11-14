import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

// Production safety check
function validateProductionConfig() {
  const isProduction = process.env.NODE_ENV === 'production';
  
  if (!isProduction) return; // Skip validation in development
  
  const errors: string[] = [];
  
  // Check critical Solana configuration
  if (!process.env.SOLANA_MINT_KEYPAIR) {
    errors.push('❌ SOLANA_MINT_KEYPAIR is not set (required for production)');
  }
  
  if (!process.env.VITE_G69_MINT_ADDRESS) {
    errors.push('❌ VITE_G69_MINT_ADDRESS is not set (required for production)');
  }
  
  const solanaNetwork = process.env.SOLANA_NETWORK || 'devnet';
  if (solanaNetwork !== 'mainnet') {
    errors.push(`⚠️  SOLANA_NETWORK is "${solanaNetwork}" (should be "mainnet" for production)`);
  }
  
  const viteNetwork = process.env.VITE_SOLANA_NETWORK;
  if (viteNetwork !== 'mainnet') {
    errors.push(`⚠️  VITE_SOLANA_NETWORK is "${viteNetwork || 'not set'}" (should be "mainnet" for production)`);
  }
  
  // Check database
  if (!process.env.DATABASE_URL) {
    errors.push('❌ DATABASE_URL is not set');
  }
  
  // Check Stripe
  if (!process.env.STRIPE_SECRET_KEY) {
    errors.push('❌ STRIPE_SECRET_KEY is not set');
  }
  
  if (errors.length > 0) {
    console.error('\n🚨 PRODUCTION CONFIGURATION ERRORS:\n');
    errors.forEach(err => console.error(`  ${err}`));
    console.error('\n📖 See MAINNET_DEPLOYMENT.md for configuration guide\n');
    
    if (errors.some(e => e.startsWith('❌'))) {
      console.error('⛔ Refusing to start in production with critical configuration errors\n');
      process.exit(1);
    } else {
      console.warn('⚠️  Starting with warnings - review configuration\n');
    }
  } else {
    console.log('✅ Production configuration validated successfully');
  }
}

// Run production validation
// TEMPORARILY DISABLED: Allow deployment without Solana secrets (simulation mode)
// validateProductionConfig();

const app = express();

// IMPORTANT: Stripe webhook needs raw body BEFORE JSON parsing
// This route must be registered before express.json() middleware
app.use('/api/webhooks/stripe', express.raw({ type: 'application/json' }));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Cache control: Prevent caching of HTML responses to ensure users always get latest bundle
app.use((req, res, next) => {
  // Intercept sendFile to add no-cache headers for HTML
  const originalSendFile = res.sendFile.bind(res);
  res.sendFile = function(path: string, ...args: any[]) {
    if (path.endsWith('.html') || path.includes('index.html')) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
    return originalSendFile(path, ...args);
  };
  next();
});

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
