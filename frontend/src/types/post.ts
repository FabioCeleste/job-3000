export interface CreatePostDto {
  author: string
  content: string
  status: string
  decisionReason: string
  postId: string
  postUrl: string
}

export interface Post {
  id: string
  author: string
  content: string
  status: string
  decisionReason: string
  postId: string
  postUrl: string
}

export interface PaginatedResponse<T> {
  data: T[]
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface PostFilters {
  status?: string
  author?: string
  limit?: number
  page?: number
}

export interface UpdatePostStatusDto {
  status: string
  decisionReason?: string
}

export interface PostWithJobs {
  post: Post
  jobs: Array<{
    id: string
    postId: number
    type: 'EMAIL' | 'LINK' | 'PHONE'
    email?: string
    link?: string
    number?: string
    stage?: 'DRAFT' | 'SENT' | 'INTERVIEW_SCHEDULED' | 'APPROVED'
  }>
}
