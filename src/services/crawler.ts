import { WebsiteData, Link } from '@/types/index';

const LINK_TIMEOUT = 5000;

export const crawler = {
  async crawlCurrentPage(): Promise<WebsiteData> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(
        () => reject(new Error('Crawl timeout')),
        LINK_TIMEOUT
      );

      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (!tabs[0]?.id) {
          clearTimeout(timer);
          reject(new Error('No active tab found'));
          return;
        }

        chrome.tabs.sendMessage(
          tabs[0].id,
          { type: 'CRAWL_WEBSITE' },
          (response) => {
            clearTimeout(timer);

            if (chrome.runtime.lastError) {
              reject(chrome.runtime.lastError);
              return;
            }

            resolve(response as WebsiteData);
          }
        );
      });
    });
  },

  normalizeUrl(url: string, baseUrl: string): string {
    try {
      const base = new URL(baseUrl);
      const resolved = new URL(url, baseUrl);

      return resolved.href.replace(/#.*$/, '');
    } catch {
      return url;
    }
  },

  isInternalLink(url: string, pageUrl: string): boolean {
    try {
      const pageUrlObj = new URL(pageUrl);
      const linkUrl = new URL(url, pageUrl);

      return linkUrl.hostname === pageUrlObj.hostname;
    } catch {
      return false;
    }
  },

  extractUniqueLinks(links: Link[]): Link[] {
    const seen = new Set<string>();
    const unique: Link[] = [];

    for (const link of links) {
      if (!seen.has(link.url)) {
        seen.add(link.url);
        unique.push(link);
      }
    }

    return unique;
  },
};
