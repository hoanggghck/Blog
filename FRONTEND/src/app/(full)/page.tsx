import HotBlogsFeature from "@/features/home/HotBlogsFeature";
import MatchingBlogsFeature from "@/features/home/MatchingBlogsFeature";
import TrendingBlogsFeature from "@/features/home/TrendingBlogsFeature";
import FilterHomeFeature from "@/features/home/FilterHomeFeature";

// Rendered per request: a static page needs the API during the build and keeps showing the posts of that day.
export const dynamic = "force-dynamic";

export default function Home() {

  return (
    <>
      <FilterHomeFeature />
      <div className="mb-8">
        <HotBlogsFeature />
      </div>
      <div className="mb-8">
        <TrendingBlogsFeature />
      </div>
      <div className="mb-8">
        <MatchingBlogsFeature />
      </div>
    </>
  );
}
