import { useMutation, useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

import {
  reactionAddReaction,
  reactionCountReactions,
  reactionHadReaction,
  reactionRemoveReaction,
} from "@/apis/reaction";
import { queryClient } from "@/lib/react-query";

export function useCreateReaction() {
  return useMutation({
    mutationFn: async (blogId: number) => {
      return await reactionAddReaction(blogId)
    },
    onSuccess: (_res, blogId) => {
      queryClient.invalidateQueries({ queryKey: ['reactionsLiked', blogId] });
      queryClient.invalidateQueries({ queryKey: ['hasReaction', blogId] });
    },
    onError: (err: any) => {
      const res = err.response;
      toast.error(res.data.message);
    },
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
    onError: (err: any) => {
      const res = err.response;
      toast.error(res.data.message);
    },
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
