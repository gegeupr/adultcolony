import express, { Request, Response, NextFunction } from "express";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import cors from "cors";
import favicon from "serve-favicon";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";
import { SwaggerTheme, SwaggerThemeNameEnum } from "swagger-themes";

import pkg from "../package.json";
import AdultColony from "./AdultColony";
import { logger } from "./utils/logger";
import scrapeRoutes from "./routes/endpoint";
import { limiter, slow } from "./utils/limit-option";

dotenv.config();

// A scraper (e.g. a Puppeteer cleanup failure) throwing outside of an Express
// request handler used to crash the entire process and take every endpoint
// down with it. Log and keep serving instead — one source failing should
// never mean the whole API goes offline.
process.on("unhandledRejection", (reason) => {
  logger.error({ event: "unhandledRejection", reason: String(reason) });
});
process.on("uncaughtException", (err) => {
  logger.error({ event: "uncaughtException", error: err.message, stack: err.stack });
});

// Railway's container hard-caps this process at a fixed memory limit (1GB on
// the current plan) — a real incident showed RSS pinned at 100% with every
// request (even a static file) taking ~19s, because the process was alive
// but stuck thrashing garbage collection instead of crashing outright, so
// Railway's restart-on-failure policy never kicked in to recover it. Exiting
// deliberately before hitting the wall lets that policy actually do its job.
const MEMORY_LIMIT_MB = Number(process.env.MEMORY_LIMIT_MB) || 1024;
const MEMORY_RESTART_THRESHOLD = 0.9;
setInterval(() => {
  const rssMb = process.memoryUsage().rss / 1024 / 1024;
  if (rssMb >= MEMORY_LIMIT_MB * MEMORY_RESTART_THRESHOLD) {
    logger.error({
      event: "memoryThresholdExceeded",
      rssMb: Math.round(rssMb),
      limitMb: MEMORY_LIMIT_MB,
    });
    process.exit(1);
  }
}, 30_000).unref();

const app = express();
const adultcolony = new AdultColony();
const theme = new SwaggerTheme();

// `trust proxy: 1` only strips the single nearest hop's address off
// X-Forwarded-For before picking "the client" — verified in production that
// Railway's network puts more than one hop in front of the app, so req.ip
// was resolving to one of Railway's own internal addresses (152.233.47.x)
// instead of the real visitor, for every single request. That fed the wrong
// clientIp into the AWEmpire promo-video API, which uses it for geo
// filtering, so it rejected the request outright ("success":false) and the
// promo video page showed only a title with no player. `true` trusts the
// whole chain and takes the left-most (original client) address instead.
app.set("trust proxy", true);

// Serve favicon (make sure the file exists in public/)
const faviconPath = path.join(__dirname, "..", "public", "favicon.ico");
if (fs.existsSync(faviconPath)) {
  app.use(favicon(faviconPath));
}

// Enable CORS
app.use(cors({ origin: "*" }));

// Serve static files from public (includes Swagger assets and index.html)
app.use(express.static(path.join(__dirname, "..", "public")));

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "AdultColony API",
      version: pkg.version,
      description:
        "API for scraping various adult websites.\n\nMade with ❤️ by Snowball",
      contact: {
        name: "Snowball",
        url: "https://t.me/snowball_official",
      },
    },
    tags: [
      { name: "Xhamster" },
      { name: "Pornhub" },
      { name: "SpankBang" },
      { name: "XNXX" },
      { name: "XVideos" },
      { name: "Eporner" },
      { name: "HentaiFox" },
      { name: "HentaiCity" },
      { name: "XAsiat" },
      { name: "JavHDToday" },
      { name: "JavTsunami" },
      { name: "JavGiga" },
      { name: "MissAv" },
    ],
  },
  apis: ["./src/routes/*.ts", "./src/swagger/*.ts", "./src/models/*.ts"],
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);

const swaggerUiOptions = {
  customSiteTitle: "AdultColony API Documentation",
  customCss: `${theme.getBuffer(
    SwaggerThemeNameEnum.DRACULA
  )}\n${fs.readFileSync(
    path.join(__dirname, "..", "public", "swagger-custom.css"),
    "utf8"
  )}`,
  customfavIcon: "/favicon.ico",
  swaggerOptions: {
    filter: true,
    displayRequestDuration: true,
    docExpansion: "none",
    defaultModelsExpandDepth: 0,
    defaultModelExpandDepth: 2,
    tryItOutEnabled: true,
    tagsSorter: "alpha",
    operationsSorter: "alpha",
    deepLinking: true,
    syntaxHighlight: { activate: true, theme: "agate" },
    showExtensions: true,
    showCommonExtensions: true,
  },
};

// Swagger UI route
app.use(
  "/docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocs, swaggerUiOptions)
);

// HTML Dashboard route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

/**
 * @swagger
 * /api/stats:
 *   get:
 *     summary: Get system statistics
 *     tags: [System]
 *     responses:
 *       200:
 *         description: Successful response with system statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 playground:
 *                   type: string
 *                 date:
 *                   type: string
 *                 rss:
 *                   type: string
 *                 heap:
 *                   type: string
 *                 server:
 *                   type: object
 *                 version:
 *                   type: string
 */
app.get("/api/stats", slow, limiter, async (req, res) => {
  const systemInfo = {
    success: true,
    playground: `http://adultcolony.site/docs`,
    date: new Date().toLocaleString(),
    rss: adultcolony.currentProccess().rss,
    heap: adultcolony.currentProccess().heap,
    server: await adultcolony.getServer(),
    version: pkg.version,
  };

  res.json(systemInfo);

  logger.info({
    path: req.path,
    method: req.method,
    ip: req.ip,
    useragent: req.get("User-Agent"),
  });
});

// API endpoints
app.use(scrapeRoutes());

// 404 Not Found Handler
app.use((req: Request, res: Response) => {
  logger.error({
    path: req.url,
    method: req.method,
    ip: req.ip,
    useragent: req.get("User-Agent"),
  });

  res.status(404).json({
    error: "Page Not Found",
    message: `No route found for ${req.method} ${req.url}`,
  });
});

// Global Error Handler — Express recognizes error-handling middleware by its
// arity (4 params), so `_next` must stay even though it's unused.
app.use((error: Error, req: Request, res: Response, _next: NextFunction) => {
  logger.error({
    error: error.message,
    stack: error.stack,
    path: req.url,
    method: req.method,
  });

  res.status(500).json({
    message: error.message,
    stack: process.env.NODE_ENV === "production" ? undefined : error.stack,
  });
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ ${pkg.name} is running at http://localhost:${PORT}`);
});
