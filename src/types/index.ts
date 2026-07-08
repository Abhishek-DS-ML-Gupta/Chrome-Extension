export interface Link {
  url: string;
  title: string;
  type: 'internal' | 'external';
}

export interface WebsiteData {
  pageTitle: string;
  url: string;
  metaDescription: string;
  h1: string[];
  h2: string[];
  navigationLinks: Link[];
  footerLinks: Link[];
  internalLinks: Link[];
  externalLinks: Link[];
  scannedAt: number;
}

export interface AnalysisResult {
  summary: string;
  navigationQuality: string;
  userJourney: string;
  suggestions: string;
}

export interface StorageData {
  websiteData?: WebsiteData;
  apiKey?: string;
  preferredModel?: string;
  darkMode?: boolean;
}

export interface FlowNode {
  id: string;
  data: { label: string };
  position: { x: number; y: number };
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
}

export interface CrawlMessage {
  type: 'CRAWL_COMPLETE';
  data: WebsiteData;
}
