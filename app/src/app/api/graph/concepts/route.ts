import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const [concepts, projects, projectConcepts, conceptRelations] =
    await Promise.all([
      prisma.concept.findMany({
        select: { id: true, name: true, slug: true },
      }),
      prisma.project.findMany({
        where: { visibility: "PUBLIC" },
        select: { id: true, title: true, slug: true },
        take: 500,
      }),
      prisma.projectConcept.findMany({
        include: {
          project: { select: { id: true, visibility: true } },
        },
      }),
      prisma.conceptRelation.findMany(),
    ]);

  const nodes: { id: string; name: string; type: "concept" | "project"; slug: string }[] = [];
  const links: { source: string; target: string; type: "tagged" | "related" }[] = [];

  for (const c of concepts) {
    nodes.push({ id: c.id, name: c.name, type: "concept", slug: c.slug });
  }

  for (const p of projects) {
    nodes.push({ id: p.id, name: p.title, type: "project", slug: p.slug });
  }

  const publicProjectIds = new Set(projects.map((p) => p.id));

  for (const pc of projectConcepts) {
    if (publicProjectIds.has(pc.project.id)) {
      links.push({ source: pc.conceptId, target: pc.projectId, type: "tagged" });
    }
  }

  for (const cr of conceptRelations) {
    links.push({ source: cr.conceptAId, target: cr.conceptBId, type: "related" });
  }

  return NextResponse.json({ nodes, links });
}
