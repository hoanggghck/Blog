# Recipes

## Read data in the browser

1. If the route is new, run `npm run api:gen`. `TagController.findOne` becomes `tagFindOne` in `apis/tag.ts`. Add a mapper to `mappers/<domain>.ts` for a new shape.
2. Add the hook to the domain's file in `hooks/`:

```ts
export function useGetTag(id: number) {
  return useQuery({
    queryKey: ["tags", id],
    queryFn: async () => toTag((await tagFindOne(id)).result),
    enabled: id > 0,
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
    mutationFn: ({ id, p }: { id: number; p: TagFormType }) => tagUpdate(id, toTagBody(p)),
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      onDone?.();
    },
    onError: (err: AxiosError<{ message: string }>) => toastError(err, "Cập nhật thẻ thất bại"),
  });
}
```

- `invalidateQueries` matches by prefix: `["blogs"]` also covers `["blogs", id]` and every page of the list. Some older keys do not follow F7 yet: the dashboard list is `["full-blogs", page]`, the details are `["category", id]` and `["tag", id]`, and comments are `["comment", blogId]`. Invalidate them by name.
- Search `hooks/` for each key you invalidate. A misspelled key fails silently.
- Disable the submit button with `isPending`.

## Add a form

Model: `features/dashboard/category/DialogCategory.tsx`.

1. Write the `zod` schema with Vietnamese messages. Match the backend DTO, including lengths.
2. Get the form type from `z.infer`, and pass `zodResolver(schema)` to `useForm`.
3. For editing, load the record and call `reset(record)` in an effect. `z.object` drops the extra fields on submit, which matters because the backend rejects unknown fields.
4. Close the dialog in the mutation's success callback, not right after `mutate()`.

With a file, pass the `File` in the mapped body. The generated function builds the `FormData` and skips `undefined` fields.

## Add a list with filters and paging

Model: `app/(full)/blog/page.tsx` with `features/blog/`.

1. The page awaits `searchParams`, fetches the first result on the server and passes it down.
2. The feature holds the filters. Changing a filter resets the page to 1, and typing is debounced.
3. The list hook receives the server result as `initialData`, only while the filters still equal the first ones.
4. Render paging with `PagePagination` from `components/commons/PagePagination.tsx`.

## Add a page

1. Choose the route group by layout: `(full)` has header and footer, `(onlyHeader)` has the header only, `(blank)` has neither.
2. Keep `page.tsx` a Server Component. Fetch there, export metadata, and pass data to a feature.
3. When `generateMetadata` and the page need the same record, put the read in `services/` with `cache()`, as `getBlogDetail` does.
4. Call `notFound()` for a missing record.
5. Add `loading.tsx` if the page waits for data.
6. A page that needs login must be added to `src/proxy.ts`, and its endpoints must be protected in the backend.

## Add a dashboard tab

Add the value to `DASHBOARD_SIDEBAR` in `const/enum.ts`, the item to `SidebarFeature.tsx`, and the feature to the map in `DashBoardContentFeature.tsx`.

## Add a shadcn/ui component

Check `components/ui/` first. `components.json` points to `src/app/globals.css`, which does not exist: the tokens are in `src/styles/theme.css`. After running the shadcn CLI, look at `git diff` and move or remove any CSS file it created.
