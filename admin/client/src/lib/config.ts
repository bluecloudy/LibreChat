// API_URL for client-side fetch calls
// In Docker: empty string (components use /api/* which gets rewritten by Next.js)
// In development: full localhost URL
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '';
