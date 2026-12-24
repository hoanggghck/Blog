import type { CreateCategoryDto, CategoryDto } from "@/apis/api.schemas";
import type { CategoryFormType, CategoryType } from "@/types/category";

export const toCategory = (dto: CategoryDto): CategoryType => ({
  id: dto.id,
  name: dto.name,
  slug: dto.slug,
  description: dto.description ?? "",
});

export const toCategoryBody = (form: CategoryFormType): CreateCategoryDto => ({
  name: form.name,
  slug: form.slug,
  description: form.description,
});
