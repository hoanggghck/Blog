import { Suspense } from "react";
import { Sparkles } from "lucide-react";

import { getBlogs } from "@/services/blog";
import { getTags } from "@/services/tag";
import { BlogList } from "@/components/blog/BlogList";
import { BlogListSkeleton } from "@/components/blog/skeleton/BlogListSkeleton";


const MatchingContent = async () => {
  const { items } = await getBlogs();
  return <BlogList blogs={items} />;
};

const TagsDisplay = async () => {
  const displayedTags = (await getTags()).slice(0, 3);

  return (
    <div className="flex gap-2">
      {displayedTags.map((tag) => (
        <span
          key={tag.id}
          className="px-3 py-1 rounded-full bg-gray-100 text-sm font-medium text-gray-700"
        >
          {tag.name}
        </span>
      ))}
    </div>
  );
};

export default function MatchingBlogsFeature() {

  return (
    <>
      <div className="flex items-center gap-3 mb-8 flex-wrap">
        <Sparkles className="w-6 h-6 text-purple-500" />
        <h2 className="text-xl font-bold text-foreground">
          Phù hợp với bạn
        </h2>
        <Suspense fallback={
          <div className="flex gap-2">
            <span className="px-3 py-1 rounded-full bg-gray-100 text-sm font-medium text-gray-700 animate-pulse">
              Loading...
            </span>
          </div>
        }>
          <TagsDisplay />
        </Suspense>
      </div>
      <Suspense fallback={<BlogListSkeleton />}>
        <MatchingContent />
      </Suspense>
    </>
  );
}
