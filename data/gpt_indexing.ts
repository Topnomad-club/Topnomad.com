export const SITE_URL = "https://topnomad.com";

export function canIndexDeployment() {
  const environment = process.env.VERCEL_ENV;
  return environment === "production" || (!environment && process.env.GPT_ALLOW_INDEXING === "true");
}
