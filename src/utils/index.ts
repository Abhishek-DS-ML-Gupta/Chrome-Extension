export function cn(...classes: (string | undefined | boolean)[]): string {
  return classes.filter((cls) => typeof cls === 'string').join(' ');
}

export function truncate(str: string, length: number = 50): string {
  return str.length > length ? str.slice(0, length) + '...' : str;
}

export function formatUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname + (urlObj.pathname.length > 1 ? urlObj.pathname : '');
  } catch {
    return url;
  }
}

export function getHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
}

export function sanitizeText(text: string): string {
  return text.replace(/[<>]/g, '').trim();
}

export function debounce<T extends (...args: never[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  return function executedFunction(...args: Parameters<T>) {
    if (timeout) clearTimeout(timeout);

    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  };
}

export function generateNodeId(url: string): string {
  return `node-${url
    .replace(/[^a-z0-9]/gi, '-')
    .toLowerCase()
    .slice(0, 50)}`;
}
