import type { CommentDto, CreateCommentDto } from "@/apis/api.schemas";
import type { CommentType, CommentWithUserType } from "@/types/comment";

export const toComment = (dto: CommentDto): CommentWithUserType => ({
  id: dto.id,
  content: dto.content,
  createdAt: dto.createdAt,
  // The backend does not return the commenter's avatar yet.
  user: { id: dto.user.id, name: dto.user.name, avatar: null },
});

export const toCommentBody = (form: CommentType): CreateCommentDto => ({
  content: form.content,
  blogId: form.blogId,
});
