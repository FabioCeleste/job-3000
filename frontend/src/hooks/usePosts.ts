import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createPost,
  fetchPosts,
  searchPosts,
  getPostCounts,
  getRecentPosts,
  getPost,
  getPostByPostId,
  updatePostStatus,
  rejectPost,
  postKeys,
} from '../services/postsService'
import type { PostFilters, UpdatePostStatusDto } from '../types/post'

export function useCreatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postKeys.lists() })
    },
  })
}

export function usePosts(filters: PostFilters) {
  return useQuery({
    queryKey: postKeys.list(filters),
    queryFn: () => fetchPosts(filters),
    staleTime: 1000 * 60 * 5,
  })
}

export function useSearchPosts(query: string) {
  return useQuery({
    queryKey: postKeys.search(query),
    queryFn: () => searchPosts(query),
    enabled: !!query,
    staleTime: 1000 * 60 * 5,
  })
}

export function usePostCounts() {
  return useQuery({
    queryKey: postKeys.counts(),
    queryFn: getPostCounts,
    staleTime: 1000 * 60 * 5,
  })
}

export function useRecentPosts(limit?: number) {
  return useQuery({
    queryKey: postKeys.recent(limit),
    queryFn: () => getRecentPosts(limit),
    staleTime: 1000 * 60 * 5,
  })
}

export function usePost(id: string) {
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: () => getPost(id),
    enabled: !!id,
  })
}

export function usePostByPostId(postId: string) {
  return useQuery({
    queryKey: postKeys.byPostId(postId),
    queryFn: () => getPostByPostId(postId),
    enabled: !!postId,
  })
}

export function useUpdatePostStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdatePostStatusDto }) =>
      updatePostStatus(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postKeys.lists() })
    },
  })
}

export function useRejectPost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => rejectPost(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postKeys.lists() })
    },
  })
}
