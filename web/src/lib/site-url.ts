export function getAppUrl(): URL {
  const configuredUrl = process.env.APP_URL?.trim();
  const deploymentUrl = process.env.VERCEL_URL?.trim();
  const source =
    configuredUrl ||
    (deploymentUrl ? `https://${deploymentUrl}` : "http://localhost:3000");

  let url: URL;
  try {
    url = new URL(source);
  } catch {
    throw new Error("APP_URL must be a valid absolute URL.");
  }
  if (
    url.protocol !== "https:" &&
    !(url.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(url.hostname))
  ) {
    throw new Error("APP_URL must use HTTPS outside local development.");
  }
  return new URL(url.origin);
}
