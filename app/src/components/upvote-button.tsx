"use client";

import { useTransition } from "react";
import { toggleUpvote } from "@/lib/actions/social";
import { Button } from "@/components/ui/button";

export function UpvoteButton({
  projectId,
  upvoteCount,
  hasUpvoted,
}: {
  projectId: string;
  upvoteCount: number;
  hasUpvoted: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant={hasUpvoted ? "default" : "outline"}
      size="sm"
      disabled={isPending}
      onClick={() => startTransition(() => toggleUpvote(projectId))}
    >
      ▲ {upvoteCount}
    </Button>
  );
}
