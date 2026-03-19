import { Suspense } from "react";
import { TrendingPage } from "@/app/features/trending/components/TrendingPage";

export default function Trending() {
  return (
    <Suspense>
      <TrendingPage />
    </Suspense>
  );
}
