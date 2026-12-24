import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import type { CategoryFormType } from "@/types";

import { categoryCreate, categoryFindAll, categoryFindOne, categoryRemove, categoryUpdate } from "@/apis/category";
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
      toast.success(message ?? '');
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (err: any) => {
    },
  });
}

export function useUpdateCategory(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({p, id}: {p: CategoryFormType, id: number}) => await categoryUpdate(id, toCategoryBody(p)),
    onSuccess: async (res) => {
      const { message } = res;
      toast.success(message ?? '');
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (err: any) => {
    },
  });
}

export function useRemoveCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (p: number) => await categoryRemove(p),
    onSuccess: async (res) => {
      const { message } = res;
      toast.success(message ?? '');
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (err: any) => {
    },
  });
}

export function useGetCategory(id: number) {
  return useQuery({
    queryKey: ["category", id],
    queryFn: async () => {
      if (id) {
        const { result } = await categoryFindOne(id);
        return toCategory(result);
      } return null
    },
    staleTime: 0,
  });
}
