import type { NextConfig } from 'next';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Next infers the workspace root by walking up for a package.json. On a machine
// with an unrelated project higher up the drive it picks that one, and then
// loads its PostCSS config instead of this app's. Pinning the root keeps the
// build and the standalone output tied to this directory wherever it is cloned.
const root = path.dirname(fileURLToPath(import.meta.url));

const config: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root },
  outputFileTracingRoot: root,
  async redirects() {
    return [
      { source: '/generate', destination: '/peca/demo', permanent: false },
      { source: '/studio', destination: '/peca/demo', permanent: false },
      { source: '/score', destination: '/peca/demo', permanent: false },
      { source: '/library', destination: '/', permanent: false },
      { source: '/home', destination: '/', permanent: false },
      { source: '/demo', destination: '/peca/demo', permanent: false },
      { source: '/demo/:path*', destination: '/peca/demo', permanent: false },
      { source: '/preview', destination: '/peca/demo', permanent: false },
      { source: '/preview/:path*', destination: '/peca/demo', permanent: false },
      { source: '/create', destination: '/peca/demo', permanent: false },
      { source: '/song/:handle/:id', destination: '/', permanent: false },
    ]
  },
};
export default config;
