import { api } from './api'
import type {
  CreatePostDto,
  Post,
  PostFilters,
  PaginatedResponse,
  UpdatePostStatusDto,
} from '../types/post'

export const postKeys = {
  all: ['posts'] as const,
  lists: () => [...postKeys.all, 'list'] as const,
  list: (filters: PostFilters) => [...postKeys.lists(), filters] as const,
  search: (query: string) => [...postKeys.lists(), 'search', query] as const,
  counts: () => [...postKeys.lists(), 'counts'] as const,
  recent: (limit?: number) => [...postKeys.lists(), 'recent', limit] as const,
  detail: (id: string) => [...postKeys.all, 'detail', id] as const,
  byPostId: (postId: string) => [...postKeys.lists(), 'byPostId', postId] as const,
}

export async function createPost(payload: CreatePostDto): Promise<CreatePostDto> {
  const { data } = await api.post<CreatePostDto>('/posts', payload)
  return data
}

export async function fetchPosts(filters: PostFilters): Promise<PaginatedResponse<Post>> {
  const { data } = await api.get('/posts', { params: filters })
  return data
}

export async function searchPosts(query: string): Promise<PaginatedResponse<Post>> {
  const { data } = await api.get('/posts/search', { params: { query } })
  return data
}

export async function getPostCounts(): Promise<Record<string, number>> {
  const { data } = await api.get('/posts/count-by-status')
  return data
}

export async function getRecentPosts(limit?: number): Promise<PaginatedResponse<Post>> {
  const { data } = await api.get('/posts/recent', { params: { limit } })
  return data
}

export async function getPost(id: string): Promise<Post> {
  const { data } = await api.get(`/posts/${id}`)
  return data
}

export async function getPostByPostId(postId: string): Promise<Post> {
  const { data } = await api.get(`/posts/by-post-id/${postId}`)
  return data
}

export async function updatePostStatus(
  id: string,
  payload: UpdatePostStatusDto
): Promise<Post> {
  const { data } = await api.put(`/posts/${id}/status`, payload)
  return data
}

export async function rejectPost(id: string, reason: string): Promise<void> {
  await api.put(`/posts/${id}/reject/${reason}`)
}