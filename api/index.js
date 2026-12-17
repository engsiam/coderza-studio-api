// Vercel serverless entrypoint. The Nest app is compiled to dist/ by
// `npm run build` (see vercel.json buildCommand); this handler reuses the
// cached Express instance across warm invocations.
module.exports = require('../dist/serverless').default;
