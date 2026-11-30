import type { NextConfig } from 'next';
const config: NextConfig = {
  serverExternalPackages: ['pdfjs-dist'],
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/(.*)', headers: [
        {key:'X-Content-Type-Options',value:'nosniff'},
        {key:'Referrer-Policy',value:'no-referrer'},
        {key:'X-Frame-Options',value:'DENY'}
      ] },
      { source: '/papers/:file*.pdf', headers: [{key:'X-Frame-Options',value:'SAMEORIGIN'}] }
    ];
  }
};
export default config;
