export interface ScrapedPost {
  id: number;
  author: string;
  created_at: Date;
  content: string;
  status: 'SCRAPING' | 'AWAITING_ANALYSIS' | 'APPROVED' | 'REJECTED';
}

export interface ScrapeResponse {
  success: boolean;
  message?: string;
  postsScraped?: number;
}
