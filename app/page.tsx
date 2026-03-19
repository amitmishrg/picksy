import { Suspense } from "react";
import { FilterProvider, VoteSessionProvider } from "@/app/features/vote/context";
import { VotePage } from "@/app/features/vote/components/VotePage";

export default function Home() {
  return (
    <Suspense>
      <FilterProvider>
        <VoteSessionProvider>
          <VotePage />
        </VoteSessionProvider>
      </FilterProvider>
    </Suspense>
  );
}
