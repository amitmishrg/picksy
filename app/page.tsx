import { Suspense } from "react";
import { FilterProvider } from "@/app/features/vote/context";
import { VotePage } from "@/app/features/vote/components/VotePage";

export default function Home() {
  return (
    <Suspense>
      <FilterProvider>
        <VotePage />
      </FilterProvider>
    </Suspense>
  );
}
