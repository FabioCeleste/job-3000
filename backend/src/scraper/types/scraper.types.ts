export interface LinkedInPost {
  // postId: string;
  // postUrl: string;
  author: string;
  content: string;
  index: number;
}

export interface ScraperStatus {
  status: 'open' | 'closed';
  currentUrl?: string;
  pageTitle?: string;
  posts?: LinkedInPost[];
  connectedAt?: string;
  error?: string;
}

export interface SavedPost extends LinkedInPost {
  id: number;
  postId: string;
  postUrl: string;
  createdAt: Date;
  status: 'AWAITING_ANALYSIS' | 'APPROVED' | 'REJECTED';
  decisionReason?: string | null;
}
