import { WebsiteData, Link } from '@/types/index';

function crawlWebsite(): WebsiteData {
  // Get basic page info
  const pageTitle = document.title || 'Untitled Page';
  const url = window.location.href;

  const metaDescription =
    document.querySelector('meta[name="description"]')?.getAttribute('content') ||
    '';

  // Get headings
  const h1Tags = Array.from(document.querySelectorAll('h1'))
    .map((el) => el.textContent?.trim() || '')
    .filter(Boolean)
    .slice(0, 5);

  const h2Tags = Array.from(document.querySelectorAll('h2'))
    .map((el) => el.textContent?.trim() || '')
    .filter(Boolean)
    .slice(0, 10);

  // Get navigation links
  const navigationLinks = extractNavLinks();

  // Get footer links
  const footerLinks = extractFooterLinks();

  // Get all internal and external links
  const { internalLinks, externalLinks } = extractAllLinks(url);

  // Remove duplicates
  const formatLinks = (links: Link[]): Link[] => {
    const seen = new Set<string>();
    return links.filter((link) => {
      if (seen.has(link.url.toLowerCase())) {
        return false;
      }
      seen.add(link.url.toLowerCase());
      return true;
    });
  };

  return {
    pageTitle,
    url,
    metaDescription,
    h1: h1Tags,
    h2: h2Tags,
    navigationLinks: formatLinks(navigationLinks),
    footerLinks: formatLinks(footerLinks),
    internalLinks: formatLinks(internalLinks),
    externalLinks: formatLinks(externalLinks),
    scannedAt: Date.now(),
  };
}

function extractNavLinks(): Link[] {
  const links: Link[] = [];
  const navSelectors = ['nav', 'header', '[role="navigation"]'];

  for (const selector of navSelectors) {
    const navElement = document.querySelector(selector);
    if (navElement) {
      const anchors = navElement.querySelectorAll('a');
      anchors.forEach((anchor) => {
        const href = anchor.getAttribute('href');
        const title = anchor.textContent?.trim() || href || '';

        if (href && title) {
          links.push({
            url: href,
            title,
            type: isInternalLink(href, window.location.href) ? 'internal' : 'external',
          });
        }
      });
      if (links.length > 0) break;
    }
  }

  return links;
}

function extractFooterLinks(): Link[] {
  const links: Link[] = [];
  const footer = document.querySelector('footer');

  if (footer) {
    const anchors = footer.querySelectorAll('a');
    anchors.forEach((anchor) => {
      const href = anchor.getAttribute('href');
      const title = anchor.textContent?.trim() || href || '';

      if (href && title) {
        links.push({
          url: href,
          title,
          type: isInternalLink(href, window.location.href) ? 'internal' : 'external',
        });
      }
    });
  }

  return links;
}

function extractAllLinks(pageUrl: string): {
  internalLinks: Link[];
  externalLinks: Link[];
} {
  const internalLinks: Link[] = [];
  const externalLinks: Link[] = [];
  const seen = new Set<string>();

  const anchors = document.querySelectorAll('a[href]');
  anchors.forEach((anchor) => {
    let href = anchor.getAttribute('href') || '';

    // Skip anchors, javascript, and mailto links
    if (!href || href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:')) {
      return;
    }

    // Normalize URL
    try {
      const base = new URL(pageUrl);
      const resolved = new URL(href, pageUrl);
      href = resolved.href.replace(/#.*$/, '');
    } catch {
      return;
    }

    if (seen.has(href.toLowerCase())) {
      return;
    }

    seen.add(href.toLowerCase());

    const title = anchor.textContent?.trim() || 'Link';
    const link: Link = {
      url: href,
      title: title.slice(0, 100),
      type: isInternalLink(href, pageUrl) ? 'internal' : 'external',
    };

    if (link.type === 'internal') {
      internalLinks.push(link);
    } else {
      externalLinks.push(link);
    }
  });

  return {
    internalLinks: internalLinks.slice(0, 50),
    externalLinks: externalLinks.slice(0, 30),
  };
}

function isInternalLink(url: string, pageUrl: string): boolean {
  try {
    const pageUrlObj = new URL(pageUrl);
    const linkUrlObj = new URL(url, pageUrl);

    return linkUrlObj.hostname === pageUrlObj.hostname;
  } catch {
    return false;
  }
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'CRAWL_WEBSITE') {
    try {
      const data = crawlWebsite();
      sendResponse(data);
    } catch (error) {
      sendResponse({
        error: error instanceof Error ? error.message : 'Failed to crawl website',
      });
    }
  }
});

export {};
