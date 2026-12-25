import { cache } from "react";
import { isAxiosError } from "axios";

import type { FilterState } from "@/types/common";

import { blogCountCategory, blogFindAll, blogFindOne } from "@/apis/blog";
import { HTTP_STATUS } from "@/const/httpStatus";
import { sanitizePostHtml } from "@/lib/sanitize-post";
import { toBlog, toBlogQuery, toCategoryBlog } from "@/mappers/blog";
import { toPage } from "@/mappers/common";

export const getBlogs = async (filter: Partial<FilterState> = {}) => {
  const { result } = await blogFindAll(toBlogQuery(filter));
  return toPage(result, toBlog);
};

export const getBlogDetail = cache(async (postId: number) => {
  try {
    const { result } = await blogFindOne(postId);
    // The API cleans posts when they are saved. This also covers posts from before that.
    return { ...toBlog(result), content: sanitizePostHtml(result.content) };
  } catch (error) {
    // The post does not exist or is not published.
    if (isAxiosError(error) && error.response?.status === HTTP_STATUS.NotFound) return null;
    throw error;
  }
});

export const getCategoryBlogs = cache(async () => {
  const { result } = await blogCountCategory();
  return result.map(toCategoryBlog);
});
