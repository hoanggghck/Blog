"use client";
import { useEffect, useMemo, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { Trash, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { debounce } from "lodash";
import toast from "react-hot-toast";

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
import { TextEditor } from "@/components/commons/TextEditor";
import { useCreateBlog } from "@/hooks/blog/useBlog";
import { useCategories } from "@/hooks/category/useCategory";
import { BLOG_STATUS } from "@/const/status";
import { useGetTags } from "@/hooks/tag/useTag";
import { toSlug } from "@/utils";

/** The limit of the backend, which cannot answer when a file is much larger. */
const MAX_THUMBNAIL_SIZE = 5 * 1024 * 1024;

export default function CreateBlog() {
  const { register, handleSubmit, control, watch, setValue } =
    useForm<BlogFormType>({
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
  // Define
  const createBlog = useCreateBlog();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const watchThumbnail = watch("thumbnail");
  const watchTags = watch("tagIds" as any, []);
  const { data: categories } = useCategories();
  const { data: tags } = useGetTags();
  const router = useRouter();
  // Methods
  const onSubmit = (values: any) => {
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
                        <SelectItem value={BLOG_STATUS.DARFT.toString()}>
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
                            {categories.map((cat: any) => (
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
                    <Select
                      onValueChange={(tagId) =>
                        setValue("tagIds" as any, [...watchTags, Number(tagId)])
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Chọn thẻ" />
                      </SelectTrigger>
                      <SelectContent>
                        {tags
                          .filter((tag) => !watchTags.includes(tag.id))
                          .map((tag) => (
                            <SelectItem key={tag.id} value={tag.id.toString()}>
                              {tag.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {watchTags.map((tagId: number) => {
                        const tag = tags.find((t) => t.id === tagId);
                        if (!tag) return null;
                        return (
                          <span
                            key={tagId}
                            className="px-2 py-1 text-sm rounded-full bg-gray-200 flex items-center gap-1"
                          >
                            #{tag.name}
                            <button
                              type="button"
                              onClick={() =>
                                setValue(
                                  "tagIds" as any,
                                  watchTags.filter(
                                    (id: number) => id !== tagId,
                                  ),
                                )
                              }
                            >
                              &times;
                            </button>
                          </span>
                        );
                      })}
                    </div>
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
                    <div className="border-2 border-dashed rounded-md p-4 text-gray-500 relative">
                      {!watchThumbnail ? (
                        <div
                          className="flex flex-col items-center justify-center text-center cursor-pointer"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload className="h-6 w-6 mb-2" />
                          <p>Tải lên ảnh bìa cho bài viết của bạn.</p>
                          <Button
                            variant="outline"
                            className="mt-3 cursor-pointer"
                            type="button"
                          >
                            Chọn hình
                          </Button>
                          <Input
                            type="file"
                            className="hidden"
                            ref={fileInputRef}
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => {
                              const file = e.target.files?.[0] || null;
                              if (file && file.size > MAX_THUMBNAIL_SIZE) {
                                e.target.value = "";
                                toast.error("Ảnh bìa tối đa 5MB");
                                return;
                              }
                              field.onChange(file);
                            }}
                          />
                        </div>
                      ) : (
                        <div className="flex flex-col items-center">
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute top-2 right-2 cursor-pointer"
                            onClick={() => field.onChange(null)}
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                          <img
                            src={URL.createObjectURL(watchThumbnail as File)}
                            alt="Preview"
                            className="w-48 rounded"
                          />
                        </div>
                      )}
                    </div>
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
