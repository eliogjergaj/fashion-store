// Lets `node --test` import project modules that use extensionless relative
// imports (as Next.js does): "./config" → "./config.ts". Test-only.
import { register } from "node:module";

register("./ts-resolve-hooks.mjs", import.meta.url);
