"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

type VoteSessionContextValue = {
  /** Set of questionIds voted on in the current session */
  votedIds: Set<number>;
  markVoted: (questionId: number) => void;
  hasVoted: (questionId: number) => boolean;
  resetSession: () => void;
};

const VoteSessionContext = createContext<VoteSessionContextValue | null>(null);

export function VoteSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [votedIds, setVotedIds] = useState<Set<number>>(new Set());

  const markVoted = useCallback((questionId: number) => {
    setVotedIds((prev) => new Set(prev).add(questionId));
  }, []);

  const hasVoted = useCallback(
    (questionId: number) => votedIds.has(questionId),
    [votedIds]
  );

  const resetSession = useCallback(() => {
    setVotedIds(new Set());
  }, []);

  const value = useMemo(
    () => ({ votedIds, markVoted, hasVoted, resetSession }),
    [votedIds, markVoted, hasVoted, resetSession]
  );

  return (
    <VoteSessionContext.Provider value={value}>
      {children}
    </VoteSessionContext.Provider>
  );
}

export function useVoteSession(): VoteSessionContextValue {
  const ctx = useContext(VoteSessionContext);
  if (!ctx)
    throw new Error("useVoteSession must be used within <VoteSessionProvider>");
  return ctx;
}
