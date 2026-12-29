import type { BlogType } from "@/types";
import type { ApiResponseListType, FilterState } from "@/types/common";

import { PagePagination } from "@/components/commons/PagePagination";
import { useGetBlogs } from "@/hooks/blog/useBlog";
import BlogCard from "@/components/blog/BlogCard";

type PropsType = {
  queryParams: FilterState;
  initialData: ApiResponseListType<BlogType>;
  initialParams: FilterState;
  onChangePage: (page: number) => void;
}

export default function ListBlockFeature({
  queryParams,
  initialData,
  initialParams,
  onChangePage
}: PropsType) {
  const { data: blogData } = useGetBlogs(queryParams, initialData, initialParams);

  if (!blogData) return <p>Không có dữ liệu hiển thị</p>;

  return (
    <>
      {blogData.items.length ?
        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
          {blogData.items.map((ele) => {
            return (
              <BlogCard key={ele.id} post={ele} />
            );
          })}
        </div>
        :
        <div>Không có dữ liệu hiển thị</div>
      }
      <div className="flex justify-center">
        <PagePagination
          currentPage={blogData.page}
          limit={blogData.limit}
          onChangePage={onChangePage}
          total={blogData.total}
        />
      </div>
    </>
  );
};
