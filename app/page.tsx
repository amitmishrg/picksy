import { FilterProvider, VoteSessionProvider } from "@/app/context";
import { VotePage } from "@/app/components/VotePage";

export default function Home() {
  return (
    <FilterProvider>
      <VoteSessionProvider>
        <VotePage />
      </VoteSessionProvider>
    </FilterProvider>
  );
}
