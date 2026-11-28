// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import path from "node:path";
import { loadEnv } from "vite";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Load all env vars (including non-VITE_ server secrets) into process.env for
// server-side code only. Never expose these to the client bundle.
const serverEnv = loadEnv(process.env["NODE_ENV"] ?? "development", process.cwd(), "");
Object.assign(process.env, serverEnv);

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    plugins: [
      {
        // pdf-lib (contact form PDF) is built against tslib 1.x. In the Cloudflare
        // worker build its "tslib" import resolved to an incompatible CJS/interop
        // module ("Cannot destructure property '__extends'..."). Point pdf-lib's
        // tslib imports at tslib's plain ES module build instead. Only affects pdf-lib.
        name: "pdf-lib-tslib-esm",
        enforce: "pre" as const,
        resolveId(source: string, importer?: string) {
          if (source === "tslib" && importer && /[\\/]@?pdf-lib[\\/]/.test(importer)) {
            return path.resolve(process.cwd(), "node_modules/tslib/tslib.es6.js");
          }
          return null;
        },
      },
    ],
    resolve: {
      alias: {
        "entities/lib/decode.js": path.resolve(process.cwd(), "node_modules/entities/lib/decode.js"),
        "entities/lib/encode.js": path.resolve(process.cwd(), "node_modules/entities/lib/encode.js"),
        entities: path.resolve(process.cwd(), "node_modules/entities"),
      },
    },
  },
});
