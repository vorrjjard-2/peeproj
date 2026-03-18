"use client";

import { useState, useTransition } from "react";
import { createComment, deleteComment } from "@/lib/actions/social";
import { Button } from "@/components/ui/button";

type Comment = {
  id: string;
  body: string;
  createdAt: string;
  authorId: string;
  author: { id: string; name: string | null; image: string | null };
  replies: Comment[];
};

function CommentItem({
  comment,
  projectId,
  currentUserId,
  projectOwnerId,
  depth,
}: {
  comment: Comment;
  projectId: string;
  currentUserId?: string;
  projectOwnerId: string;
  depth: number;
}) {
  const [replying, setReplying] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [isPending, startTransition] = useTransition();

  const canDelete =
    currentUserId === comment.authorId ||
    currentUserId === projectOwnerId;

  function handleReply() {
    if (!replyBody.trim()) return;
    startTransition(async () => {
      await createComment(projectId, replyBody, comment.id);
      setReplyBody("");
      setReplying(false);
    });
  }

  function handleDelete() {
    startTransition(() => deleteComment(comment.id));
  }

  return (
    <div className={depth > 0 ? "ml-6 border-l pl-4" : ""}>
      <div className="py-3">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium">{comment.author.name || "Anonymous"}</span>
          <span className="text-muted-foreground">
            {new Date(comment.createdAt).toLocaleDateString()}
          </span>
        </div>
        <p className="mt-1 text-sm whitespace-pre-wrap">{comment.body}</p>
        <div className="mt-1 flex gap-2">
          {currentUserId && depth < 4 && (
            <button
              onClick={() => setReplying(!replying)}
              className="text-xs text-muted-foreground hover:underline"
            >
              Reply
            </button>
          )}
          {canDelete && (
            <button
              onClick={handleDelete}
              disabled={isPending}
              className="text-xs text-red-500 hover:underline"
            >
              Delete
            </button>
          )}
        </div>

        {replying && (
          <div className="mt-2 flex gap-2">
            <input
              value={replyBody}
              onChange={(e) => setReplyBody(e.target.value)}
              placeholder="Write a reply..."
              className="flex-1 rounded-md border px-3 py-1 text-sm"
              onKeyDown={(e) => e.key === "Enter" && handleReply()}
            />
            <Button size="sm" onClick={handleReply} disabled={isPending}>
              Reply
            </Button>
          </div>
        )}
      </div>

      {comment.replies.map((reply) => (
        <CommentItem
          key={reply.id}
          comment={reply}
          projectId={projectId}
          currentUserId={currentUserId}
          projectOwnerId={projectOwnerId}
          depth={depth + 1}
        />
      ))}
    </div>
  );
}

export function Comments({
  projectId,
  projectOwnerId,
  comments,
  currentUserId,
}: {
  projectId: string;
  projectOwnerId: string;
  comments: Comment[];
  currentUserId?: string;
}) {
  const [body, setBody] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit() {
    if (!body.trim()) return;
    startTransition(async () => {
      await createComment(projectId, body);
      setBody("");
    });
  }

  return (
    <div>
      {currentUserId && (
        <div className="flex gap-2 mb-4">
          <input
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 rounded-md border px-3 py-2 text-sm"
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
          <Button onClick={handleSubmit} disabled={isPending}>
            Comment
          </Button>
        </div>
      )}

      {comments.length === 0 ? (
        <p className="text-sm text-muted-foreground">No comments yet.</p>
      ) : (
        <div className="divide-y">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              projectId={projectId}
              currentUserId={currentUserId}
              projectOwnerId={projectOwnerId}
              depth={0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
