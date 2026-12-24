import type { CreateTagDto, TagDto } from "@/apis/api.schemas";
import type { TagFormType, TagType } from "@/types/tag";

export const toTag = (dto: TagDto): TagType => ({
  id: dto.id,
  name: dto.name,
  slug: dto.slug,
  description: dto.description ?? "",
});

export const toTagBody = (form: TagFormType): CreateTagDto => ({
  name: form.name,
  slug: form.slug,
  description: form.description,
});
