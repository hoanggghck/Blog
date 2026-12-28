import { BLOG_STATUS } from "@/const/status";

export interface BlogType {
  id: number;
  title: string;
  /** The first words of the post, without HTML. */
  excerpt: string;
  slug: string;
  author: {
    avatar: string;
    id: number;
    name: string;
  };
  category: {
    id: number;
    name: string;
  };
  tag: {
    id: number;
    name: string;
  };
  createdAt: string;
  thumbnailUrl: string;
};

export interface BlogDetailType extends BlogType {
  content: string;
}

export interface BlogFormType {
  title: string;
  slug: string;
  content: string;
  categoryId: number;
  tagId: number;
  status: BLOG_STATUS;
  thumbnail?: File | null;
}

export interface CategoryBlogType {
  id: number;
  name: string;
  count: number;
  description: string;
  color: string;
}
