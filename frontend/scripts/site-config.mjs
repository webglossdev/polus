export const DEFAULT_SITE = 'https://polus.webglossdev.tech';

export const BRAND_NAME = 'Polus';
export const SITE_NAME = 'Polus · 12 Axes';
export const SITE = (process.env.SITE_URL || process.env.VITE_SITE_URL || DEFAULT_SITE).trim().replace(/\/+$/, '');
export const SITE_HOST = new URL(SITE).host;
export const SITE_HOST_UPPER = SITE_HOST.toUpperCase();
