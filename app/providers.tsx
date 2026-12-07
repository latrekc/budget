"use client";

import { RouterProvider } from "@heroui/react";
import { useRouter } from "next/navigation";
import { Suspense } from "react";
import { RelayEnvironmentProvider } from "react-relay";

import { FiltersProvider } from "./components/Filters/FiltersProvider";
import { environment } from "./lib/relay";
import { PubSubProvider } from "./lib/usePubSub";

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  return (
    <RelayEnvironmentProvider environment={environment}>
      <RouterProvider navigate={router.push}>
        <PubSubProvider>
          <Suspense>
            <FiltersProvider>{children}</FiltersProvider>
          </Suspense>
        </PubSubProvider>
      </RouterProvider>
    </RelayEnvironmentProvider>
  );
}
