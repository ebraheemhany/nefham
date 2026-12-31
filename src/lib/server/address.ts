/** The site has an address of its own once the company sets one. Until then it is a trial version. */
const own = process.env.BETTER_AUTH_URL;
/** Set by Vercel for every project, such as nefham.vercel.app. */
const trial = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = new URL(own || (trial ? `https://${trial}` : "http://localhost:3000"));
/** Search engines are asked to leave the trial version out. */
export const isTrial = !own;
