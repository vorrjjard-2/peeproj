import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  const status = req.nextUrl.searchParams.get("status");
  const concept = req.nextUrl.searchParams.get("concept");
  const sort = req.nextUrl.searchParams.get("sort") || "recent";

  if (!q && !concept) {
    return NextResponse.json({ projects: [] });
  }

  const where: any = { visibility: "PUBLIC" as const };

  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }

  if (status && ["IDEA", "IN_PROGRESS", "COMPLETED", "ARCHIVED"].includes(status)) {
    where.status = status;
  }

  if (concept) {
    where.concepts = {
      some: { concept: { slug: concept } },
    };
  }

  let orderBy: any;
  if (sort === "upvotes") {
    orderBy = { upvotes: { _count: "desc" as const } };
  } else {
    orderBy = { createdAt: "desc" as const };
  }

  const projects = await prisma.project.findMany({
    where,
    orderBy,
    take: 50,
    include: {
      owner: { select: { id: true, name: true, image: true } },
      concepts: { include: { concept: true } },
      _count: { select: { upvotes: true } },
    },
  });

  return NextResponse.json({ projects });
}
