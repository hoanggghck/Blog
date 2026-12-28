import type { CommentDto, CreateCommentDto } from "@/apis/api.schemas";
import type { CommentType, CommentWithUserType } from "@/types/comment";

export const toComment = (dto: CommentDto): CommentWithUserType => ({
  id: dto.id,
  content: dto.content,
  createdAt: dto.createdAt,
  user: { id: dto.user.id, name: dto.user.name, avatar: dto.user.avatarUrl },
});

export const toCommentBody = (form: CommentType): CreateCommentDto => ({
  content: form.content,
  blogId: form.blogId,
});
