import { cache } from "react";

import { tagFindAll } from "@/apis/tag";
import { toTag } from "@/mappers/tag";

export const getTags = cache(async () => {
  const { result } = await tagFindAll();
  return result.map(toTag);
});
