import type { ApiResponseListType } from "@/types/common";

/** Maps every item of a page and keeps the paging fields. */
export const toPage = <S, T>(dto: ApiResponseListType<S>, toItem: (item: S) => T): ApiResponseListType<T> => ({
  items: dto.items.map(toItem),
  page: dto.page,
  total: dto.total,
  limit: dto.limit,
});
