import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { AxiosError } from "axios";

import {
  reactionAddReaction,
  reactionCountReactions,
  reactionHadReaction,
  reactionRemoveReaction,
} from "@/apis/reaction";
import { toastError } from "@/lib/toast-error";
import { useAuthenStore } from "@/stores/useAuthenStore";

export function useCreateReaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (blogId: number) => {
      return await reactionAddReaction(blogId);
    },
    onSuccess: (_res, blogId) => {
      queryClient.invalidateQueries({ queryKey: ["reactionsLiked", blogId] });
      queryClient.invalidateQueries({ queryKey: ["hasReaction", blogId] });
    },
    onError: (err: AxiosError<{ message: string }>) => toastError(err, "Thích bài viết thất bại"),
  });
}

export function useRemoveReaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (blogId: number) => {
      return await reactionRemoveReaction(blogId);
    },
    onSuccess: (_res, blogId) => {
      queryClient.invalidateQueries({ queryKey: ["reactionsLiked", blogId] });
      queryClient.invalidateQueries({ queryKey: ["hasReaction", blogId] });
    },
    onError: (err: AxiosError<{ message: string }>) => toastError(err, "Bỏ thích bài viết thất bại"),
  });
}

export const useGetUserHasReactionBlog = (id: number) => {
  const { user, isAuthorize } = useAuthenStore();
  return useQuery<boolean, Error>({
    queryKey: ["hasReaction", id, user.id],
    queryFn: async () => (await reactionHadReaction(id)).result,
    enabled: isAuthorize,
    retry: false,
    staleTime: Infinity,
  });
};

export const useGetReactionsByBlog = (id: number) => {
  return useQuery<number, Error>({
    queryKey: ["reactionsLiked", id],
    queryFn: async () => {
      return (await reactionCountReactions(id)).result;
    },
    retry: false,
    staleTime: Infinity,
  });
};
