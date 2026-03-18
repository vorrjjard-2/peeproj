import Link from "next/link";
import { prisma } from "@/lib/db";
import { SearchBar } from "@/components/search-bar";

export const dynamic = "force-dynamic";

function ProjectCard({ project }: { project: any }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="block rounded-lg border p-5 hover:border-foreground/20 transition-colors"
    >
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-lg font-semibold">{project.title}</h2>
          <p className="text-sm text-muted-foreground mt-1">
            by {project.owner.name} · {project._count.upvotes} upvotes
          </p>
        </div>
        <span className="text-xs rounded-full bg-secondary px-2 py-1 capitalize">
          {project.status.toLowerCase().replace("_", " ")}
        </span>
      </div>
      <p className="text-sm mt-2 line-clamp-2">
        {project.description.slice(0, 200)}
      </p>
      {project.concepts.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {project.concepts.map(({ concept }: any) => (
            <span
              key={concept.id}
              className="rounded-full bg-secondary px-2 py-0.5 text-xs"
            >
              {concept.name}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}

export default async function HomePage() {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const projectInclude = {
    owner: { select: { id: true, name: true } },
    concepts: { include: { concept: true } },
    _count: { select: { upvotes: true } },
  };

  const [trending, recent] = await Promise.all([
    prisma.project.findMany({
      where: { visibility: "PUBLIC" },
      orderBy: { upvotes: { _count: "desc" } },
      take: 5,
      include: projectInclude,
    }),
    prisma.project.findMany({
      where: { visibility: "PUBLIC" },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: projectInclude,
    }),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold mb-3">PeeProj</h1>
        <p className="text-muted-foreground mb-6">
          Share projects, remix ideas, explore the graph.
        </p>
        <div className="max-w-md mx-auto">
          <SearchBar />
        </div>
      </div>

      {/* Trending */}
      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Trending</h2>
        {trending.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No projects yet.{" "}
            <Link href="/projects/new" className="text-blue-600 hover:underline">
              Create the first one!
            </Link>
          </p>
        ) : (
          <div className="space-y-3">
            {trending.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </section>

      {/* New */}
      <section>
        <h2 className="text-xl font-semibold mb-4">New</h2>
        {recent.length === 0 ? (
          <p className="text-sm text-muted-foreground">No projects yet.</p>
        ) : (
          <div className="space-y-3">
            {recent.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
