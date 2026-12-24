import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

// The build for a live website: separate, cacheable files, so visitors only download the page they open.
//   npx vite build --config vite.deploy.config.ts
// vite.config.ts stays as it is: it packs everything into a single HTML file, which React.lazy cannot split.

/** Used by every page behind the login, and by nothing in front of it. */
const SIGNED_IN_SHARED =
  /\/src\/(features\/(vehicles|fuel|service|expenses|reminders)\/(api|hooks)|lib\/(format|mileage|reminders|combine-queries|fetch-all-rows)|contexts\/(DataProvider|VehicleContext|RecordFormContext))\.tsx?$/;

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

// What the first screen of each area is made of. Deeper pages, such as /app/fuel, use the entry for their area.
const FIRST_SCREENS: Record<string, string[]> = {
  "/": ["/pages/landing/LandingPage.tsx"],
  "/login": ["/pages/auth/LoginPage.tsx"],
  "/register": ["/pages/auth/RegisterPage.tsx"],
  "/app": ["/components/layout/AppLayout.tsx", "/pages/app/DashboardPage.tsx", "/lib/supabase.ts"],
  "/admin": ["/components/layout/AdminLayout.tsx", "/pages/admin/AdminOverviewPage.tsx", "/lib/supabase.ts"],
};

/**
 * Lets the browser fetch the font and the files of the first screen together with the entry script.
 * Otherwise it would only learn about them after that script had been downloaded and run.
 */
function preloadFirstScreen(): Plugin {
  let base = "/";
  let supabaseUrl: string | undefined;
  return {
    name: "mototrack-preload-first-screen",
    configResolved(config) {
      base = config.base;
      supabaseUrl = config.env.VITE_SUPABASE_URL;
    },
    transformIndexHtml: {
      order: "post",
      handler(_html, { bundle }) {
        const files = Object.values(bundle ?? {});
        const chunks = new Map(files.filter((file) => file.type === "chunk").map((chunk) => [chunk.fileName, chunk]));
        const withImports = (fileName: string, found = new Set<string>()): Set<string> => {
          if (!found.has(fileName)) {
            found.add(fileName);
            chunks.get(fileName)?.imports.forEach((imported) => withImports(imported, found));
          }
          return found;
        };

        const entry = [...chunks.values()].find((chunk) => chunk.isEntry);
        const font = files.find((file) => /inter-latin-wght-normal.*\.woff2$/.test(file.fileName));
        if (!entry || !font) throw new Error("The entry script or the font is missing from the build.");
        const alreadyLoaded = withImports(entry.fileName);

        const screens = Object.fromEntries(
          Object.entries(FIRST_SCREENS).map(([route, modules]) => {
            const needed = modules.flatMap((module) => {
              const chunk = [...chunks.values()].find((candidate) => candidate.moduleIds.some((id) => id.endsWith(module)));
              if (!chunk) throw new Error(`${module} is missing from the build.`);
              return [...withImports(chunk.fileName)];
            });
            return [route, [...new Set(needed)].filter((file) => !alreadyLoaded.has(file)).map((file) => base + file)];
          })
        );

        const script = `(function(){
          var screens=${JSON.stringify(screens)},path=location.pathname;
          function add(rel,href){var link=document.createElement("link");link.rel=rel;link.href=href;link.crossOrigin="";document.head.appendChild(link)}
          (screens[path]||screens[path.replace(/^(\\/[^/]+).*/,"$1")]||[]).forEach(function(file){add("modulepreload",file)});
          ${supabaseUrl ? `if(/^\\/(app|admin)/.test(path))add("preconnect",${JSON.stringify(new URL(supabaseUrl).origin)});` : ""}
        })()`.replace(/\n\s*/g, "");

        return [
          { tag: "link", attrs: { rel: "preload", as: "font", type: "font/woff2", href: base + font.fileName, crossorigin: "" }, injectTo: "head-prepend" },
          { tag: "script", children: script, injectTo: "head" },
        ];
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadFirstScreen()],
  resolve: { alias: { "@": path.resolve(projectRoot, "src") } },
  build: {
    rollupOptions: {
      output: {
        // React and Supabase are named so returning visitors keep them cached when app code changes.
        // Icons, and the data code shared by every signed-in page, are grouped because they would
        // otherwise be dozens of tiny requests.
        // Recharts and the form libraries are left out on purpose: Rollup already keeps them with the
        // pages that import them lazily, and naming them can pull shared helpers, and with those the
        // whole library, into the first download.
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom)\//.test(id)) return "react";
          if (/node_modules\/@supabase\//.test(id)) return "supabase";
          if (/node_modules\/lucide-react\//.test(id)) return "icons";
          if (/node_modules\/(@tanstack|date-fns)\//.test(id) || SIGNED_IN_SHARED.test(id)) return "records";
        },
      },
    },
  },
});
