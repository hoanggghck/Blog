import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import type { AxiosError } from "axios";
import type { CommentType } from "@/types/comment";

import { commentCreate, commentGetCommentsByBlogId } from "@/apis/comment";
import { toastError } from "@/lib/toast-error";
import { toComment, toCommentBody } from "@/mappers/comment";
import { toPage } from "@/mappers/common";

export function useCreateComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (p: CommentType) => {
      return await commentCreate(toCommentBody(p));
    },
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["comment"] });
    },
    onError: (err: AxiosError<{ message: string }>) => toastError(err, "Gửi bình luận thất bại"),
  });
}

/** Comes in pages, the newest comments first. */
export function useGetComment(blogId: number) {
  return useInfiniteQuery({
    queryKey: ["comment", blogId],
    queryFn: async ({ pageParam }) => {
      const { result } = await commentGetCommentsByBlogId(blogId, { page: pageParam });
      return toPage(result, toComment);
    },
    initialPageParam: 1,
    getNextPageParam: ({ page, limit, total }) => (page * limit < total ? page + 1 : undefined),
    select: ({ pages }) => ({
      total: pages[0].total,
      // A new comment pushes the others down, so the next page can start with one that is already here.
      items: [...new Map(pages.flatMap(({ items }) => items).map((item) => [item.id, item])).values()],
    }),
    enabled: !!blogId,
    staleTime: 0,
  });
}
