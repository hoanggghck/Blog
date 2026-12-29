"use client";
import { useEffect, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { useRouter } from "next/navigation";
import { debounce } from "lodash";

import type { BlogFormType } from "@/types";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { TagPicker } from "@/components/blog/TagPicker";
import { ThumbnailInput } from "@/components/blog/ThumbnailInput";
import { TextEditor } from "@/components/commons/TextEditor";
import { useCreateBlog } from "@/hooks/blog/useBlog";
import { useCategories } from "@/hooks/category/useCategory";
import { BLOG_STATUS } from "@/const/status";
import { useGetTags } from "@/hooks/tag/useTag";
import { toSlug } from "@/utils";

/** The form offers several tags, but the API takes one. */
type CreateBlogForm = BlogFormType & { tagIds: number[] };

export default function CreateBlogFeature() {
  const { register, handleSubmit, control, watch, setValue } =
    useForm<CreateBlogForm>({
      defaultValues: {
        categoryId: 0,
        content: "",
        slug: "",
        // Only published posts are visible, and there is no screen yet to publish a draft later.
        status: BLOG_STATUS.PUBLISH,
        tagId: 0,
        title: "",
        thumbnail: null,
      },
    });
  const createBlog = useCreateBlog();
  const watchTags = watch("tagIds", []);
  const { data: categories } = useCategories();
  const { data: tags } = useGetTags();
  const router = useRouter();
  const onSubmit = (values: CreateBlogForm) => {
    const payload: BlogFormType = {
      ...values,
      tagId: values.tagIds?.[0] ?? 0,
    };
    createBlog.mutate(payload);
  };
  const debouncedSetSlug = useMemo(
    () =>
      debounce((title: string) => {
        setValue("slug", toSlug(title), { shouldValidate: true });
      }, 300),
    [setValue],
  );
  useEffect(() => {
    return () => {
      debouncedSetSlug.cancel();
    };
  }, [debouncedSetSlug]);
  const onChangeSlug = (title: string) => {
    setValue("title", title);
    debouncedSetSlug(title);
  };

  return (
    <div className="h-full">
      <div className="bg-white p-6 pb-30">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <div className="md:col-span-2 space-y-6">
            <Card>
              <div className="px-6 flex justify-between">
                <h2 className="text-xl font-semibold">Viết bài của bạn</h2>
              </div>
              <CardContent className="px-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Tiêu đề bài viết
                  </label>
                  <Input
                    placeholder="Enter your post title..."
                    {...register("title")}
                    onChange={(e) => onChangeSlug(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    URL Slug
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">/post/</span>
                    <Input
                      placeholder="post-url-slug"
                      {...register("slug")}
                      onChange={(e) => {
                        const clean = toSlug(e.target.value);
                        setValue("slug", clean, { shouldValidate: true });
                      }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Controller
              control={control}
              name="content"
              render={({ field }) => <TextEditor setContent={field.onChange} />}
            />
          </div>
          <div className="flex flex-col space-y-6 justify-between">
            <Card>
              <CardContent className="px-6 space-y-4">
                <h3 className="font-semibold">Cài đặt công khai</h3>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <Select
                      onValueChange={(val) =>
                        field.onChange(Number(val) as BLOG_STATUS)
                      }
                      value={field.value?.toString()}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Trạng thái" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={BLOG_STATUS.DRAFT.toString()}>
                          Bản nháp
                        </SelectItem>
                        <SelectItem value={BLOG_STATUS.PUBLISH.toString()}>
                          Công khai
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {categories && (
                  <>
                    <h3 className="font-semibold flex items-center gap-2">
                      Mục
                    </h3>
                    <Controller
                      control={control}
                      name="categoryId"
                      render={({ field }) => (
                        <Select
                          onValueChange={(val) => field.onChange(Number(val))}
                          value={field.value ? String(field.value) : ""}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Chọn mục" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((cat) => (
                              <SelectItem
                                key={cat.id}
                                value={cat.id.toString()}
                              >
                                {cat.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </>
                )}
                {tags && (
                  <>
                    <h3 className="font-semibold">Thẻ</h3>
                    <TagPicker tags={tags} value={watchTags} onChange={(tagIds) => setValue("tagIds", tagIds)} />
                  </>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardContent className="px-6 space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  Hình ảnh
                </h3>
                <Controller
                  control={control}
                  name="thumbnail"
                  render={({ field }) => (
                    <ThumbnailInput value={field.value} onChange={field.onChange} />
                  )}
                />
              </CardContent>
            </Card>
          </div>
          <div className="fixed bottom-0 left-0 w-full border-t bg-white px-6 py-3 shadow-md">
            <div className="max-w-7xl mx-auto flex justify-end items-center">
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => router.back()}
                >
                  Trở về
                </Button>
                <Button
                  className="bg-purple-600 hover:bg-purple-700 text-white "
                  type="submit"
                >
                  Lưu bài
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
