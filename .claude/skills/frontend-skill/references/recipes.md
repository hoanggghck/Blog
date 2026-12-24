# Recipes

## Read data in the browser

1. Add the call to `apis/<domain>.ts`: `apiServicePublic` if the backend route is `@Public()`, otherwise `apiServicePrivate`. The generics are `get<Result>`, `post<Body, Result>`, `put<Body, Result>` and `delete<Result>`.
2. Add the hook to the domain's file in `hooks/`:

```ts
export function useGetComments(blogId: number) {
  return useQuery({
    queryKey: ["comments", blogId],
    queryFn: async () => (await commentApi.getCommentsByBlogId(blogId)).data.result,
    enabled: blogId > 0,
  });
}
```

3. In the feature, handle loading, error and empty as separate states.

`useSuspenseQuery` needs a `<Suspense>` above the component that calls it, not inside it. `features/blog/BlogFeature.tsx` shows the arrangement.

## Change data

```ts
export function useUpdateTag(onDone?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, p }: { id: number; p: TagFormType }) => tagApi.update(p, id),
    onSuccess: (res) => {
      toast.success(res.data.message);
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      onDone?.();
    },
    onError: (err: AxiosError<{ message: string }>) => {
      toast.error(err.response?.data?.message ?? "Cập nhật thẻ thất bại");
    },
  });
}
```

- `invalidateQueries` matches by prefix: `["blogs"]` also covers `["blogs", id]` and every page of the list. The dashboard list has its own key, `["full-blogs", page]`.
- Search `hooks/` for each key you invalidate. A misspelled key fails silently.
- Disable the submit button with `isPending`.

## Add a form

Model: `features/dashboard/category/DialogCategory.tsx`.

1. Write the `zod` schema with Vietnamese messages. Match the backend DTO, including lengths.
2. Get the form type from `z.infer`, and pass `zodResolver(schema)` to `useForm`.
3. For editing, load the record and call `reset(record)` in an effect. `z.object` drops the extra fields on submit, which matters because the backend rejects unknown fields.
4. Close the dialog in the mutation's success callback, not right after `mutate()`.

With a file, build a `FormData` in the hook and send it through `apiServicePrivateUploadFile`. `FormData` turns `undefined` into the text `"undefined"`, so append a field only when it has a value.

## Add a list with filters and paging

Model: `app/(full)/blog/page.tsx` with `features/blog/`.

1. The page awaits `searchParams`, fetches the first result on the server and passes it down.
2. The feature holds the filters. Changing a filter resets the page to 1, and typing is debounced.
3. The list hook receives the server result as `initialData`, only while the filters still equal the first ones.
4. Render paging with `PaginationCommon` from `components/commons/PagePagination.tsx`.

## Add a page

1. Choose the route group by layout: `(full)` has header and footer, `(onlyHeader)` has the header only, `(blank)` has neither.
2. Keep `page.tsx` a Server Component. Fetch there, export metadata, and pass data to a feature.
3. When `generateMetadata` and the page need the same record, put the read in `services/` with `cache()`, as `getBlogDetail` does.
4. Call `notFound()` for a missing record.
5. Add `loading.tsx` if the page waits for data.
6. A page that needs login must be added to `src/middleware.ts`, and its endpoints must be protected in the backend.

## Add a dashboard tab

Add the value to `DASHBOARD_SIDEBAR` in `const/enum.ts`, the item to `SidebarFeature.tsx`, and the feature to the map in `DashBoardContentFeature.tsx`.

## Add a shadcn/ui component

Check `components/ui/` first. `components.json` points to `src/app/globals.css`, which does not exist: the tokens are in `src/styles/theme.css`. After running the shadcn CLI, look at `git diff` and move or remove any CSS file it created.
