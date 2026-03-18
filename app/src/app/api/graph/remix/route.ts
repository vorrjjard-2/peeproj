import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const [projects, inspirations] = await Promise.all([
    prisma.project.findMany({
      where: { visibility: "PUBLIC" },
      select: { id: true, title: true, slug: true },
      take: 500,
    }),
    prisma.projectInspiration.findMany({
      include: {
        sourceProject: { select: { id: true, visibility: true } },
        inspiredProject: { select: { id: true, visibility: true } },
      },
    }),
  ]);

  const publicIds = new Set(projects.map((p) => p.id));

  const nodes = projects.map((p) => ({
    id: p.id,
    name: p.title,
    slug: p.slug,
  }));

  const links = inspirations
    .filter(
      (i) => publicIds.has(i.sourceProjectId) && publicIds.has(i.inspiredProjectId)
    )
    .map((i) => ({
      source: i.sourceProjectId,
      target: i.inspiredProjectId,
      isPrimary: i.isPrimary,
    }));

  return NextResponse.json({ nodes, links });
}
