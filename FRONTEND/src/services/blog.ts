import { cache } from "react";
import { isAxiosError } from "axios";

import { blogApi } from "@/apis";
import { HTTP_STATUS } from "@/const/httpStatus";

export const getBlogDetail = cache(async (postId: number) => {
  try {
    const { data } = await blogApi.getDetail(postId);
    return data.result;
  } catch (error) {
    // The post does not exist or is not published.
    if (isAxiosError(error) && error.response?.status === HTTP_STATUS.NotFound) return null;
    throw error;
  }
});