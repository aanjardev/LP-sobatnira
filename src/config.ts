export const siteConfig = {
  demoUrl: '',
  appUrl: '',
};

// Hanya URL web resmi; konfigurasi kosong memakai dialog penjelasan.
export function getCtaDestination(value: string): string | null {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}
