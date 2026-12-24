import { cache } from "react";
import { isAxiosError } from "axios";

import { blogApi } from "@/apis";
import { sanitizePostHtml } from "@/lib/sanitize-post";
import { HTTP_STATUS } from "@/const/httpStatus";

export const getBlogDetail = cache(async (postId: number) => {
  try {
    const { data } = await blogApi.getDetail(postId);
    // The API cleans posts when they are saved. This also covers posts from before that.
    return { ...data.result, content: sanitizePostHtml(data.result.content) };
  } catch (error) {
    // The post does not exist or is not published.
    if (isAxiosError(error) && error.response?.status === HTTP_STATUS.NotFound) return null;
    throw error;
  }
});