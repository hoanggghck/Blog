import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import type { TagFormType } from "@/types";

import { tagCreate, tagFindAll, tagFindOne, tagRemove, tagUpdate } from "@/apis/tag";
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
      toast.success(message ?? '');
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (err: any) => {
    },
  });
}

export function useUpdateTag(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({p, id}: {p: TagFormType, id: number}) => await tagUpdate(id, toTagBody(p)),
    onSuccess: async (res, { id }) => {
      const { message } = res;
      toast.success(message ?? '');
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      queryClient.invalidateQueries({ queryKey: ['tag', id] });
      if (onSuccessCallback) onSuccessCallback();
    },
    onError: (err: any) => {
    },
  });
}

export function useRemoveTag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (p: number) => await tagRemove(p),
    onSuccess: async (res) => {
      const { message } = res;
      toast.success(message ?? '');
      queryClient.invalidateQueries({ queryKey: ['tags'] });
    },
    onError: (err: any) => {
    },
  });
}

export function useGetTag(id: number) {
  return useQuery({
    queryKey: ["tag", id],
    queryFn: async () => {
      if (id) {
        const { result } = await tagFindOne(id);
        return toTag(result);
      } return null
    },
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
}
