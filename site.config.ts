// Set the production domain here, or override it with BOPLET_SITE_URL at build time.
export const DEFAULT_SITE_URL = 'https://boplet.meetmefinn.com';

export function siteOrigin(configured = process.env.BOPLET_SITE_URL): string {
 const value = configured === undefined ? DEFAULT_SITE_URL : configured.trim();
 const url = URL.parse(value);
 if (!url || url.protocol !== 'https:' || !/^https:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(value)) {
  throw new Error('BOPLET_SITE_URL must be an HTTPS origin, e.g. https://avatars.example.com');
 }
 return url.origin;
}
