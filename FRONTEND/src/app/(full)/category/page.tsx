import { CategoryCard } from "@/components/category/CategoryCard";
import { Badge } from "@/components/ui/badge";
import { getCategoryBlogs } from "@/services/blog";

// Rendered per request: a static page needs the API during the build and keeps showing the posts of that day.
export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  return {
    title: 'Danh sách danh mục bài viết',
    description: 'Mô tả danh sách danh mục bài viết',
   
  };
}
export default async function Category() {
  const categories = await getCategoryBlogs();

  return (
    <>
      <div className="flex gap-3 mb-8">
        <h2 className="text-2xl font-bold text-foreground">Các danh mục</h2>
        <Badge className="text-xs" variant={"secondary"}>
          {categories.length} danh mục
        </Badge>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
        {categories.map((cat, index) => (
          <CategoryCard cat={cat} key={index} />
        ))}
      </div>
    </>
  )
  
}