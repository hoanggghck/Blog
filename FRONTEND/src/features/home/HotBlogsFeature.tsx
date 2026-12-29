import { Suspense } from "react";
import { Flame } from "lucide-react";

import { getBlogs } from "@/services/blog";
import { BlogList } from "@/components/blog/BlogList";
import { BlogListSkeleton } from "@/components/blog/skeleton/BlogListSkeleton";

const HotBlogsContent = async () => {
  const { items } = await getBlogs();

  return (
    <BlogList blogs={items} />
  );
};

export default function HotBlogsFeature() {

  return (
    <>
      <div className="flex items-center gap-3 mb-8">
        <Flame className="w-6 h-6 text-purple-500" />
        <h2 className="text-2xl font-bold text-foreground">Bài viết phổ biến</h2>
      </div>
      <Suspense fallback={<BlogListSkeleton />}>
        <HotBlogsContent />
      </Suspense>
    </>
  );
}
