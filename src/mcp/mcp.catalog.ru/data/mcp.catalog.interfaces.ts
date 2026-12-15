export interface IMCPCatalogServer {
  name: string;
  slug: string;
  canonical_slug: string;
  url: string;
  registry_name: string;
  author: string;
  summary: string;
  category: string;
  repo: string;
  homepage: string;
  package: string | null;
  endpoint?: string;
  language: string | null;
  license: string | null;
  stars: number;
  clients: string[];
  tools: unknown[];
  atomno: boolean;
  score: number;
}

export interface IStructuredSearchServerResult {
  found: boolean;
  query: string;
  count: number;
  total_matched: number;
  results: IMCPCatalogServer[];
  message?: string;
}

export interface SearchServerResultType {
  content: {
    type: string;
    text: string;
  }[];
  structuredContent: IStructuredSearchServerResult;
  isError: boolean;
}