import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { deleteProject } from "@/lib/actions/project";
import { createRemix } from "@/lib/actions/remix";
import { AddInspiration } from "@/components/add-inspiration";
import { UpvoteButton } from "@/components/upvote-button";
import { Comments } from "@/components/comments";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();

  const project = await prisma.project.findUnique({
    where: { slug },
    include: {
      owner: true,
      concepts: { include: { concept: true } },
      inspiredBy: { include: { sourceProject: true } },
      remixes: { include: { inspiredProject: true } },
      _count: { select: { upvotes: true, comments: true } },
    },
  });

  if (!project) notFound();

  const isOwner = session?.user?.id === project.ownerId;

  const hasUpvoted = session?.user?.id
    ? !!(await prisma.upvote.findUnique({
        where: {
          userId_projectId: {
            userId: session.user.id,
            projectId: project.id,
          },
        },
      }))
    : false;

  const comments = await prisma.comment.findMany({
    where: { projectId: project.id, parentId: null },
    orderBy: { createdAt: "asc" },
    include: {
      author: { select: { id: true, name: true, image: true } },
      replies: {
        orderBy: { createdAt: "asc" },
        include: {
          author: { select: { id: true, name: true, image: true } },
          replies: {
            orderBy: { createdAt: "asc" },
            include: {
              author: { select: { id: true, name: true, image: true } },
              replies: {
                orderBy: { createdAt: "asc" },
                include: {
                  author: { select: { id: true, name: true, image: true } },
                  replies: {
                    orderBy: { createdAt: "asc" },
                    include: {
                      author: { select: { id: true, name: true, image: true } },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{project.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            by{" "}
            <Link
              href={`/users/${project.owner.id}`}
              className="hover:underline"
            >
              {project.owner.name}
            </Link>
            {" · "}
            <span className="capitalize">
              {project.status.toLowerCase().replace("_", " ")}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <UpvoteButton
            projectId={project.id}
            upvoteCount={project._count.upvotes}
            hasUpvoted={hasUpvoted}
          />
          {session?.user && !isOwner && (
            <form
              action={async () => {
                "use server";
                await createRemix(project.id);
              }}
            >
              <Button size="sm" type="submit">
                Remix This
              </Button>
            </form>
          )}
          {isOwner && (
            <>
              <Link href={`/projects/${slug}/edit`}>
                <Button variant="outline" size="sm">
                  Edit
                </Button>
              </Link>
              <form
                action={async () => {
                  "use server";
                  await deleteProject(project.id);
                }}
              >
                <Button variant="destructive" size="sm" type="submit">
                  Delete
                </Button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Concepts */}
      {project.concepts.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {project.concepts.map(({ concept }) => (
            <Link
              key={concept.id}
              href={`/concepts/${concept.slug}`}
              className="rounded-full bg-secondary px-3 py-1 text-xs hover:bg-secondary/80"
            >
              {concept.name}
            </Link>
          ))}
        </div>
      )}

      {/* Links */}
      <div className="mt-4 flex gap-4 text-sm">
        {project.repoUrl && (
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            Repository
          </a>
        )}
        {project.demoUrl && (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            Live Demo
          </a>
        )}
      </div>

      {/* Description */}
      <div className="prose prose-sm mt-8 max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {project.description}
        </ReactMarkdown>
      </div>

      {/* Instructions */}
      {project.instructions && (
        <div className="mt-10">
          <h2 className="text-xl font-semibold mb-4">
            Replication Instructions
          </h2>
          <div className="prose prose-sm max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {project.instructions}
            </ReactMarkdown>
          </div>
        </div>
      )}

      {/* Inspired By */}
      <div className="mt-10">
        <h2 className="text-xl font-semibold mb-3">Inspired By</h2>
        {project.inspiredBy.length > 0 && (
          <ul className="space-y-1 mb-3">
            {project.inspiredBy.map(({ sourceProject }) => (
              <li key={sourceProject.id}>
                <Link
                  href={`/projects/${sourceProject.slug}`}
                  className="text-blue-600 hover:underline"
                >
                  {sourceProject.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
        {isOwner && <AddInspiration projectId={project.id} />}
      </div>

      {/* Remixes */}
      {project.remixes.length > 0 && (
        <div className="mt-10">
          <h2 className="text-xl font-semibold mb-3">Remixes</h2>
          <ul className="space-y-1">
            {project.remixes.map(({ inspiredProject }) => (
              <li key={inspiredProject.id}>
                <Link
                  href={`/projects/${inspiredProject.slug}`}
                  className="text-blue-600 hover:underline"
                >
                  {inspiredProject.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Comments */}
      <div className="mt-10">
        <h2 className="text-xl font-semibold mb-4">
          Comments ({project._count.comments})
        </h2>
        <Comments
          projectId={project.id}
          projectOwnerId={project.ownerId}
          comments={JSON.parse(JSON.stringify(comments))}
          currentUserId={session?.user?.id}
        />
      </div>
    </div>
  );
}
