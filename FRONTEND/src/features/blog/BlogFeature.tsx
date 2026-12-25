'use client'
import { debounce } from "lodash";
import { Suspense, useEffect, useMemo, useReducer } from "react"

import type { BlogType } from "@/types"
import type { ApiResponseListType, FilterAction, FilterState } from "@/types/common"

import ListBlock from "./ListBlockFeature";
import FilterBlock from "./FilterBlogFeature";
import { FilterBlockSkeleton } from "@/components/filter/FilterBlockSkeleton";
import { SkeletonListBlog } from "@/components/blog/skeleton/BlogListSkeleton";


const filterReducer = (state: FilterState, action: FilterAction): FilterState => {
  switch (action.type) {
    case 'SET_PAGE':
      return { ...state, page: action.payload };
    case 'APPLY_KEYWORD':
      return { 
        ...state, 
        page: 1,
        keyword: action.payload.keyword
      };
    case 'APPLY_CAT':
      return { 
        ...state, 
        page: 1,
        category_id: action.payload.cat
      };
    case 'RESET':
      return { ...state, page: 1, keyword: '', category_id: 0 };
    default:
      return state;
  }
};

type PropsType = {
  data: ApiResponseListType<BlogType>;
  /** The filter that `data` was loaded with. */
  filter: Pick<FilterState, 'keyword' | 'category_id'>;
}

export default function BlogFeature({ data: initialData, filter }: PropsType) {
  // Hooks
  const initialParams = useMemo(() => ({
    page: initialData.page,
    limit: initialData.limit,
    ...filter,
  }), []); 
  const [queryParams, dispatch] = useReducer(filterReducer, initialParams);
  const debouncedDispatch = useMemo(
    () => debounce((keyword: string) => {
      dispatch({
        type: "APPLY_KEYWORD",
        payload: { keyword },
      });
    }, 500),
    []
  );
  useEffect(() => {
    return () => {
      debouncedDispatch.cancel();
    };
  }, [debouncedDispatch]);
  // Handler
  const handleCategoryChange = (val: string) => {
    const catId = Number(val);
    dispatch({
      type: "APPLY_CAT",
      payload: { cat: catId }
    });
  };
  const onChangePage = (newPage: number) => {
    dispatch({ type: 'SET_PAGE', payload: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <Suspense fallback={<FilterBlockSkeleton />}>
        <FilterBlock 
          handleCategoryChange={handleCategoryChange}
          debouncedDispatch={debouncedDispatch}
          queryParams={queryParams}
        />
      </Suspense>
      <Suspense fallback={<SkeletonListBlog />}>
        <ListBlock 
          queryParams={queryParams}
          initialData={initialData}
          initialParams={initialParams}
          onChangePage={onChangePage}
        />
      </Suspense>
    </>
  )
}
