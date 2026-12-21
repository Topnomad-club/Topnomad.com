export const SITE_URL = "https://www.topnomads.com";

export function canIndexDeployment() {
  const environment = process.env.VERCEL_ENV;
  return environment === "production" || (!environment && process.env.GPT_ALLOW_INDEXING === "true");
}
