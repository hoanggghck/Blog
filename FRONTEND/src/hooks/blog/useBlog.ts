import { useMutation, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

import type { AxiosError } from "axios";
import type { BlogFormType, BlogType } from "@/types";
import type { ApiResponseListType } from "@/types/common";

import { blogCreate, blogFindAll, blogFindAllFull, blogFindOne } from "@/apis/blog";
import { toastError } from "@/lib/toast-error";
import { toBlog, toBlogBody, toBlogQuery } from "@/mappers/blog";
import { toPage } from "@/mappers/common";

export function useCreateBlog() {
  return useMutation({
    mutationFn: async (payload: BlogFormType) => await blogCreate(toBlogBody(payload)),
    onSuccess: (res) => {
      const { message } = res;
      toast.success(message ?? "Tạo blog thành công");
    },
    onError: (err: AxiosError<{ message: string }>) => toastError(err, "Tạo blog thất bại"),
  });
}

export const useGetBlogs = (
  params: any,
  initialData?: ApiResponseListType<BlogType>,
  initialParams?: any
) => {
  const shouldUseInitialData = initialData && initialParams && 
    params.page === initialParams.page &&
    params.limit === initialParams.limit &&
    params.keyword === initialParams.keyword &&
    params.category_id === initialParams.category_id;

  return useSuspenseQuery({
    queryKey: [
      "blogs",
      params.page,
      params.limit,
      params.keyword,
      params.category_id,
    ],
    queryFn: async () => {
      const { result } = await blogFindAll(toBlogQuery(params));
      return toPage(result, toBlog);
    },
    initialData: shouldUseInitialData ? initialData : undefined,
    staleTime: 5 * 60 * 1000, // Cache 5 phút
  });
};

export const useGetFullBlogs = (
  page: number,
) => {
  return useSuspenseQuery({
    queryKey: [
      "full-blogs",
      page,
    ],
    queryFn: async () => {
      const { result } = await blogFindAllFull({ page });
      return toPage(result, toBlog);
    },
    staleTime: 5 * 60 * 1000
  });
};

export const useGetBlog = (id: number, options?: { enabled?: boolean }) => {
  return useQuery<BlogType, Error>({
    queryKey: ["blogs", id],
    queryFn: async () => {
      const { result } = await blogFindOne(id);
      return toBlog(result);
    },
    staleTime: Infinity,
    retry: false,
    ...options,
  });
};