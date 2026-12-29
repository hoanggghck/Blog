import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import type { AxiosError } from "axios";
import type { CategoryFormType } from "@/types";

import { categoryCreate, categoryFindAll, categoryFindOne, categoryRemove, categoryUpdate } from "@/apis/category";
import { toastError } from "@/lib/toast-error";
import { toCategory, toCategoryBody } from "@/mappers/category";

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { result } = await categoryFindAll();
      return result.map(toCategory);
    },
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
}

export function useCreateCategory(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (p: CategoryFormType) => await categoryCreate(toCategoryBody(p)),
    onSuccess: async (res) => {
      const { message } = res;
      toast.success(message ?? "");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (err: AxiosError<{ message: string }>) => toastError(err, "Tạo danh mục thất bại"),
  });
}

export function useUpdateCategory(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({p, id}: {p: CategoryFormType, id: number}) => await categoryUpdate(id, toCategoryBody(p)),
    onSuccess: async (res) => {
      const { message } = res;
      toast.success(message ?? "");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (err: AxiosError<{ message: string }>) => toastError(err, "Cập nhật danh mục thất bại"),
  });
}

export function useRemoveCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (p: number) => await categoryRemove(p),
    onSuccess: async (res) => {
      const { message } = res;
      toast.success(message ?? "");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err: AxiosError<{ message: string }>) => toastError(err, "Xóa danh mục thất bại"),
  });
}

export function useGetCategory(id: number) {
  return useQuery({
    queryKey: ["category", id],
    queryFn: async () => {
      if (id) {
        const { result } = await categoryFindOne(id);
        return toCategory(result);
      } return null;
    },
    staleTime: 0,
  });
}
