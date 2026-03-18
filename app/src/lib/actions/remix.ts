"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

export async function createRemix(sourceProjectId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const source = await prisma.project.findUnique({
    where: { id: sourceProjectId },
  });
  if (!source) throw new Error("Source project not found");

  // Generate unique slug
  let slug = `${source.slug}-remix`;
  let suffix = 0;
  while (await prisma.project.findUnique({ where: { slug } })) {
    suffix++;
    slug = `${source.slug}-remix-${suffix}`;
  }

  const remix = await prisma.project.create({
    data: {
      title: `${source.title} (Remix)`,
      slug,
      description: "",
      status: "IDEA",
      visibility: "PUBLIC",
      ownerId: session.user.id,
    },
  });

  // Create the primary inspiration link
  await prisma.projectInspiration.create({
    data: {
      sourceProjectId: source.id,
      inspiredProjectId: remix.id,
      isPrimary: true,
    },
  });

  redirect(`/projects/${slug}/edit`);
}

export async function addInspiration(projectId: string, sourceProjectId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { contributors: true },
  });
  if (!project) throw new Error("Not found");

  const isOwner = project.ownerId === session.user.id;
  const isContributor = project.contributors.some(
    (c) => c.userId === session.user!.id
  );
  if (!isOwner && !isContributor) throw new Error("Unauthorized");

  // Prevent self-linking
  if (projectId === sourceProjectId) throw new Error("Cannot link to self");

  // Check source exists
  const source = await prisma.project.findUnique({
    where: { id: sourceProjectId },
  });
  if (!source) throw new Error("Source project not found");

  await prisma.projectInspiration.upsert({
    where: {
      sourceProjectId_inspiredProjectId: {
        sourceProjectId,
        inspiredProjectId: projectId,
      },
    },
    update: {},
    create: {
      sourceProjectId,
      inspiredProjectId: projectId,
      isPrimary: false,
    },
  });
}

export async function removeInspiration(projectId: string, sourceProjectId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project || project.ownerId !== session.user.id)
    throw new Error("Unauthorized");

  await prisma.projectInspiration.deleteMany({
    where: {
      sourceProjectId,
      inspiredProjectId: projectId,
    },
  });
}

export async function searchProjects(query: string) {
  if (!query || query.length < 2) return [];

  const projects = await prisma.project.findMany({
    where: {
      visibility: "PUBLIC",
      title: { contains: query, mode: "insensitive" },
    },
    select: { id: true, title: true, slug: true },
    take: 10,
  });

  return projects;
}
