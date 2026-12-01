// Resolve hook: "./config" → "./config.ts" for relative imports without an extension.
export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context);
  } catch (err) {
    const relative = specifier.startsWith("./") || specifier.startsWith("../");
    const hasExt = /\.[cm]?[jt]sx?$/.test(specifier);
    if (err && err.code === "ERR_MODULE_NOT_FOUND" && relative && !hasExt) {
      for (const ext of [".ts", ".tsx", "/index.ts"]) {
        try {
          return await next(specifier + ext, context);
        } catch {
          // try the next extension
        }
      }
    }
    throw err;
  }
}
