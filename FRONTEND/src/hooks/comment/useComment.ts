import { useMutation, useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

import type { CommentType } from "@/types/comment";

import { commentCreate, commentGetCommentsByBlogId } from "@/apis/comment";
import { queryClient } from "@/lib/react-query";
import { toComment, toCommentBody } from "@/mappers/comment";

export function useCreateComment() {
  return useMutation({
    mutationFn: async (p: CommentType) => {
      return await commentCreate(toCommentBody(p))
    },
    onSuccess: (_res) => {
      toast.success(_res.message);
      queryClient.invalidateQueries({ queryKey: ['comment'] });
    },
    onError: (err: any) => {
      const res = err.response;
      toast.error(res.data.message);
    },
  });
}
export function useGetComment(blogId: number) {
  return useQuery({
    queryKey: ["comment"],
    queryFn: async () => {
      if (blogId) {
        const { result } = await commentGetCommentsByBlogId(blogId);
        return result.map(toComment);
      } return null
    },
    staleTime: 0,
  });
}