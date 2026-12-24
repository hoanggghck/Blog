import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { ApiResponseListType } from "@/types/common";
import type { UserType } from "@/types/user";

import { userFindAll } from "@/apis/user";
import { toPage } from "@/mappers/common";
import { toUser } from "@/mappers/user";

const fetchUsers = async (page: number): Promise<ApiResponseListType<UserType>> => {
  const { result } = await userFindAll({ page });
  return toPage(result, toUser);
};

export const useGetUsers = (page: number) => {
  return useQuery<ApiResponseListType<UserType>, Error>({
    queryKey: ["users", page],
    queryFn: () => fetchUsers(page),
    placeholderData: keepPreviousData, 
    staleTime: 5 * 60 * 1000,
  });
};
