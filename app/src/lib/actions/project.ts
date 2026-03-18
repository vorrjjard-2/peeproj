"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { z } from "zod/v4";

const projectSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().min(1),
  repoUrl: z.url().optional().or(z.literal("")),
  demoUrl: z.url().optional().or(z.literal("")),
  instructions: z.string().optional(),
  status: z.enum(["IDEA", "IN_PROGRESS", "COMPLETED", "ARCHIVED"]),
  visibility: z.enum(["PUBLIC", "UNLISTED"]),
  concepts: z.string().optional(), // comma-separated concept names
});

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

async function ensureUniqueSlug(base: string): Promise<string> {
  let slug = slugify(base);
  let suffix = 0;
  while (await prisma.project.findUnique({ where: { slug } })) {
    suffix++;
    slug = `${slugify(base)}-${suffix}`;
  }
  return slug;
}

export async function createProject(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const raw = Object.fromEntries(formData.entries());
  const parsed = projectSchema.parse(raw);

  const slug = await ensureUniqueSlug(parsed.title);

  const project = await prisma.project.create({
    data: {
      title: parsed.title,
      slug,
      description: parsed.description,
      repoUrl: parsed.repoUrl || null,
      demoUrl: parsed.demoUrl || null,
      instructions: parsed.instructions || null,
      status: parsed.status,
      visibility: parsed.visibility,
      ownerId: session.user.id,
    },
  });

  // Handle concepts
  if (parsed.concepts) {
    const conceptNames = parsed.concepts
      .split(",")
      .map((c) => c.trim().toLowerCase())
      .filter(Boolean);

    for (const name of conceptNames) {
      const conceptSlug = slugify(name);
      const concept = await prisma.concept.upsert({
        where: { slug: conceptSlug },
        update: {},
        create: {
          name,
          slug: conceptSlug,
          createdById: session.user.id,
        },
      });
      await prisma.projectConcept.create({
        data: { projectId: project.id, conceptId: concept.id },
      });
    }
  }

  redirect(`/projects/${slug}`);
}

export async function updateProject(projectId: string, formData: FormData) {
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

  const raw = Object.fromEntries(formData.entries());
  const parsed = projectSchema.parse(raw);

  await prisma.project.update({
    where: { id: projectId },
    data: {
      title: parsed.title,
      description: parsed.description,
      repoUrl: parsed.repoUrl || null,
      demoUrl: parsed.demoUrl || null,
      instructions: parsed.instructions || null,
      status: parsed.status,
      visibility: parsed.visibility,
    },
  });

  // Sync concepts: remove old, add new
  await prisma.projectConcept.deleteMany({ where: { projectId } });

  if (parsed.concepts) {
    const conceptNames = parsed.concepts
      .split(",")
      .map((c) => c.trim().toLowerCase())
      .filter(Boolean);

    for (const name of conceptNames) {
      const conceptSlug = slugify(name);
      const concept = await prisma.concept.upsert({
        where: { slug: conceptSlug },
        update: {},
        create: {
          name,
          slug: conceptSlug,
          createdById: session.user.id,
        },
      });
      await prisma.projectConcept.create({
        data: { projectId, conceptId: concept.id },
      });
    }
  }

  redirect(`/projects/${project.slug}`);
}

export async function deleteProject(projectId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });
  if (!project || project.ownerId !== session.user.id)
    throw new Error("Unauthorized");

  await prisma.project.delete({ where: { id: projectId } });
  redirect("/");
}
