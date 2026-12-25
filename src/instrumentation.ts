export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { validateRuntimeEnvironment } = await import("./lib/server/environment");
    validateRuntimeEnvironment(process.env.APP_ENV, process.env.VERCEL_ENV);
  }
}
