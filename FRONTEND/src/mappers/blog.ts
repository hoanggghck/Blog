import type {
  BlogDto,
  BlogFindAllParams,
  CategoryCountDto,
  CreateBlogFormDto,
} from "@/apis/api.schemas";
import type { BlogFormType, BlogType, CategoryBlogType } from "@/types/blog";
import type { FilterState } from "@/types/common";

import { BLOG_STATUS } from "@/const/status";

const STATUS: Record<BLOG_STATUS, CreateBlogFormDto["status"]> = {
  [BLOG_STATUS.PUBLISH]: "published",
  [BLOG_STATUS.DARFT]: "draft",
};

export const toBlog = (dto: BlogDto): BlogType => ({
  id: dto.id,
  title: dto.title,
  slug: dto.slug,
  content: dto.content,
  // The backend does not return the author's avatar yet.
  author: { id: dto.author.id, name: dto.author.name, avatar: "" },
  category: { id: dto.category.id, name: dto.category.name },
  tag: { id: dto.tag.id, name: dto.tag.name },
  thumbnailUrl: dto.thumbnailUrl,
  createdAt: dto.createdAt,
});

export const toCategoryBlog = (dto: CategoryCountDto): CategoryBlogType => ({
  id: dto.id,
  name: dto.name,
  description: dto.description ?? "",
  count: dto.count,
  color: dto.color,
});

export const toBlogQuery = (filter: Partial<FilterState>): BlogFindAllParams => ({
  page: filter.page,
  limit: filter.limit,
  keyword: filter.keyword,
  category_id: filter.category_id,
});

/** Reads the filter from the address of a page. A value that the API would reject counts as no filter. */
export const toBlogFilter = (keyword: unknown, categoryId: unknown) => ({
  keyword: typeof keyword === "string" ? keyword.slice(0, 255) : "",
  category_id: typeof categoryId === "string" && /^\d{1,9}$/.test(categoryId) ? Number(categoryId) : 0,
});

export const toBlogBody = (form: BlogFormType): CreateBlogFormDto => ({
  title: form.title,
  slug: form.slug,
  content: form.content,
  categoryId: form.categoryId,
  tagId: form.tagId,
  status: STATUS[form.status],
  thumbnail: form.thumbnail ?? undefined,
});
