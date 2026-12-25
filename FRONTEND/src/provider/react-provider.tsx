"use client";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

import { queryClient } from "@/lib/react-query";
import { useAuthenStore } from "@/stores/useAuthenStore";

// Everything cached may belong to the user who leaves.
useAuthenStore.subscribe((state, before) => {
  if (before.accessToken && !state.accessToken) queryClient.clear();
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
