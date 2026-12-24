import { cache } from "react";

import type { FilterState } from "@/types/common";

import { blogCountCategory, blogFindAll, blogFindOne } from "@/apis/blog";
import { toBlog, toBlogQuery, toCategoryBlog } from "@/mappers/blog";
import { toPage } from "@/mappers/common";

export const getBlogs = async (filter: Partial<FilterState> = {}) => {
  const { result } = await blogFindAll(toBlogQuery(filter));
  return toPage(result, toBlog);
};

export const getBlogDetail = cache(async (postId: number) => {
  const { result } = await blogFindOne(postId);
  return toBlog(result);
});

export const getCategoryBlogs = cache(async () => {
  const { result } = await blogCountCategory();
  return result.map(toCategoryBlog);
});
