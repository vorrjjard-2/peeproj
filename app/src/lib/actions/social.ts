"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function toggleUpvote(projectId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const existing = await prisma.upvote.findUnique({
    where: {
      userId_projectId: {
        userId: session.user.id,
        projectId,
      },
    },
  });

  if (existing) {
    await prisma.upvote.delete({ where: { id: existing.id } });
  } else {
    await prisma.upvote.create({
      data: { userId: session.user.id, projectId },
    });
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { slug: true },
  });
  if (project) revalidatePath(`/projects/${project.slug}`);
}

export async function createComment(
  projectId: string,
  body: string,
  parentId?: string
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  if (!body.trim()) throw new Error("Comment cannot be empty");

  await prisma.comment.create({
    data: {
      body: body.trim(),
      authorId: session.user.id,
      projectId,
      parentId: parentId || null,
    },
  });

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { slug: true },
  });
  if (project) revalidatePath(`/projects/${project.slug}`);
}

export async function deleteComment(commentId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    include: { project: { select: { ownerId: true, slug: true } } },
  });
  if (!comment) throw new Error("Not found");

  const isAuthor = comment.authorId === session.user.id;
  const isProjectOwner = comment.project.ownerId === session.user.id;
  if (!isAuthor && !isProjectOwner) throw new Error("Unauthorized");

  await prisma.comment.delete({ where: { id: commentId } });
  revalidatePath(`/projects/${comment.project.slug}`);
}
