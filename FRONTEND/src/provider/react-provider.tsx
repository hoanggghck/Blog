"use client";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

import { queryClient } from "@/lib/react-query";
import { useAuthenStore } from "@/stores/useAuthenStore";

// When the user leaves, the cached copy must go too. Otherwise UserHydrator puts it back on the next page.
useAuthenStore.subscribe((state, before) => {
  if (before.isAuthorize && !state.isAuthorize) queryClient.removeQueries({ queryKey: ["userInfo"] });
});

export default function ReactQueryProvider(
  { children }:
  { children: React.ReactNode }
) {

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
