import { defineConfig } from "vite";
import autoprefixer from "autoprefixer";
import { resolve } from "node:path";
import { INVITE } from "./src/config.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Title / WhatsApp preview tags are static HTML (crawlers do not run JS), so they are filled from config.js at build time.
function inviteHtml() {
  return {
    name: "invite-html",
    transformIndexHtml(html) {
      const { couple, event, siteUrl } = INVITE;
      const title = `${couple.groom} & ${couple.bride} — ${event.title} Invitation`;
      const desc = "A personal invitation is waiting for you. Tap to open.";
      const base = siteUrl ? siteUrl.replace(/\/+$/, "") + "/" : null;
      const extra = base
        ? [
            `<meta property="og:url" content="${esc(base)}">`,
            `<meta property="og:image" content="${esc(base)}og.jpg">`,
            `<meta property="og:image:width" content="1200">`,
            `<meta property="og:image:height" content="630">`,
            `<meta name="twitter:image" content="${esc(base)}og.jpg">`
          ].join("\n    ")
        : "<!-- set siteUrl in src/config.js and rebuild to enable the WhatsApp preview picture -->";
      return html
        .replace(/{{TITLE}}/g, esc(title))
        .replace(/{{DESC}}/g, esc(desc))
        .replace("{{OG_EXTRA}}", extra);
    }
  };
}

// Dev-preview helper only: `DEMO_PREVIEW=1 npm run preview` opens straight into the sample-details demo.
function demoRedirect() {
  return {
    name: "demo-redirect",
    configurePreviewServer(server) {
      if (!process.env.DEMO_PREVIEW) return;
      server.middlewares.use((req, res, next) => {
        if (req.url === "/" || req.url === "/index.html") {
          res.statusCode = 302;
          res.setHeader("Location", "./?demo=1");
          res.end();
          return;
        }
        next();
      });
    }
  };
}

export default defineConfig({
  base: "./",
  plugins: [inviteHtml(), demoRedirect()],
  css: { postcss: { plugins: [autoprefixer()] } },
  build: {
    target: "es2019",
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
    // two pages: the invitation itself and the host-only personal-link maker
    rollupOptions: { input: { main: resolve(import.meta.dirname, "index.html"), links: resolve(import.meta.dirname, "links.html") } }
  },
  preview: { allowedHosts: true },
  server: { allowedHosts: true }
});
