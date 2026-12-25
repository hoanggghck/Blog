import { getBlogs } from "@/services/blog";
import BlogFeature from "@/features/blog/BlogFeature";
import { toBlogFilter } from "@/mappers/blog";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata() {
  return {
    title: 'Danh sách bài viết',
    description: 'Mô tả danh sách bài viết',
   
  };
}
export default async function Blogs({searchParams}: PageProps) {
  const { keyword, category_id } = await searchParams;
  const filter = toBlogFilter(keyword, category_id);
  const blogs = await getBlogs(filter);
  return (
    <BlogFeature data={blogs} filter={filter} />
  )
}
