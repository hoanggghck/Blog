export interface CommentType {
  content: string;
  blogId: number;
}

export interface CommentWithUserType {
  id: number;
  content: string;
  createdAt: string;
  user: {
    id: number;
    name: string;
    avatar: string | null;
  };
}
