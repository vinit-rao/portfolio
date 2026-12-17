// Where the live printer feed comes from. The site is served over https, so this has to be a public
// https address (a Tailscale Funnel on vi-server), not the tailnet-only http://100.91.23.23:8081.
// Override at build time with VITE_PRINTER_BASE if the address ever changes.
export const PRINTER_BASE = (import.meta.env.VITE_PRINTER_BASE || 'https://vi-server.taila01038.ts.net').replace(/\/$/, '');
export const STREAM_URL = `${PRINTER_BASE}/?action=stream`;
export const STATUS_URL = `${PRINTER_BASE}/print-status`;
