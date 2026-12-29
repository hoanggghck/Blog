import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import type { AxiosError } from "axios";
import type { TagFormType } from "@/types";

import { tagCreate, tagFindAll, tagFindOne, tagRemove, tagUpdate } from "@/apis/tag";
import { toastError } from "@/lib/toast-error";
import { toTag, toTagBody } from "@/mappers/tag";

export function useGetTags() {
  return useQuery({
    queryKey: ["tags"],
    queryFn: async () => {
      const { result } = await tagFindAll();
      return result.map(toTag);
    },
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
}

export function useCreateTag(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (p: TagFormType) => await tagCreate(toTagBody(p)),
    onSuccess: async (res) => {
      const { message } = res;
      toast.success(message ?? "");
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (err: AxiosError<{ message: string }>) => toastError(err, "Tạo thẻ thất bại"),
  });
}

export function useUpdateTag(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({p, id}: {p: TagFormType, id: number}) => await tagUpdate(id, toTagBody(p)),
    onSuccess: async (res, { id }) => {
      const { message } = res;
      toast.success(message ?? "");
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      queryClient.invalidateQueries({ queryKey: ["tag", id] });
      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (err: AxiosError<{ message: string }>) => toastError(err, "Cập nhật thẻ thất bại"),
  });
}

export function useRemoveTag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (p: number) => await tagRemove(p),
    onSuccess: async (res) => {
      const { message } = res;
      toast.success(message ?? "");
      queryClient.invalidateQueries({ queryKey: ["tags"] });
    },
    onError: (err: AxiosError<{ message: string }>) => toastError(err, "Xóa thẻ thất bại"),
  });
}

export function useGetTag(id: number) {
  return useQuery({
    queryKey: ["tag", id],
    queryFn: async () => {
      if (id) {
        const { result } = await tagFindOne(id);
        return toTag(result);
      } return null;
    },
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
}
