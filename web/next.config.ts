import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // eigenständiger build für docker: server.js + nur die nötigen node_modules
  output: 'standalone',
  // fetch-anfragen an die api im terminal anzeigen
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  turbopack: {
    // next.js app liegt in web/, nicht im hauptordner (dort wo die api liegt)
    root: __dirname,
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
