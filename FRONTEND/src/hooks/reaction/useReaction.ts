import { useMutation, useQuery } from "@tanstack/react-query";

import type { AxiosError } from "axios";

import {
  reactionAddReaction,
  reactionCountReactions,
  reactionHadReaction,
  reactionRemoveReaction,
} from "@/apis/reaction";
import { queryClient } from "@/lib/react-query";
import { toastError } from "@/lib/toast-error";

export function useCreateReaction() {
  return useMutation({
    mutationFn: async (blogId: number) => {
      return await reactionAddReaction(blogId)
    },
    onSuccess: (_res, blogId) => {
      queryClient.invalidateQueries({ queryKey: ['reactionsLiked', blogId] });
      queryClient.invalidateQueries({ queryKey: ['hasReaction', blogId] });
    },
    onError: (err: AxiosError<{ message: string }>) => toastError(err, "Thích bài viết thất bại"),
  });
}
export function useRemoveReaction() {
  return useMutation({
    mutationFn: async (blogId: number) => {
      return await reactionRemoveReaction(blogId)
    },
    onSuccess: (_res, blogId) => {
      queryClient.invalidateQueries({ queryKey: ['reactionsLiked', blogId] });
      queryClient.invalidateQueries({ queryKey: ['hasReaction', blogId] });
    },
    onError: (err: AxiosError<{ message: string }>) => toastError(err, "Bỏ thích bài viết thất bại"),
  });
}

export const useGetUserHasReactionBlog = (id: number) => {
  return useQuery<boolean, Error>({
    queryKey: ["hasReaction", id],
    queryFn: async () => {
      const token = sessionStorage.getItem('accessToken');
      if (token) {
        return (await reactionHadReaction(id)).result;
      }
      return false;
    },
    retry: false,
    staleTime: Infinity,
  });
}

export const useGetReactionsByBlog = (id: number) => {
  return useQuery<number, Error>({
    queryKey: ["reactionsLiked", id],
    queryFn: async () => {
      return (await reactionCountReactions(id)).result;
    },
    retry: false,
    staleTime: Infinity,
  });
}
