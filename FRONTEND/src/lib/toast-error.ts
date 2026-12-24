import toast from "react-hot-toast";

import type { AxiosError } from "axios";

import { HTTP_STATUS } from "@/const/httpStatus";

/** Shows why a private request failed. Silent on a 401, because the private client has already said that the session ended. */
export const toastError = (error: AxiosError<{ message: string }>, fallback: string) => {
  if (error.response?.status === HTTP_STATUS.Unauthorized) return;
  toast.error(error.response?.data?.message ?? fallback);
};
