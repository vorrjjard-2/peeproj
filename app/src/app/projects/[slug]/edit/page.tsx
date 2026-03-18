import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { updateProject } from "@/lib/actions/project";
import { ProjectForm } from "@/components/project-form";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const project = await prisma.project.findUnique({
    where: { slug },
    include: {
      concepts: { include: { concept: true } },
      contributors: true,
    },
  });

  if (!project) notFound();

  const isOwner = project.ownerId === session.user.id;
  const isContributor = project.contributors.some(
    (c) => c.userId === session.user!.id
  );
  if (!isOwner && !isContributor) redirect("/");

  const updateWithId = updateProject.bind(null, project.id);

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-bold mb-6">Edit Project</h1>
      <ProjectForm
        action={updateWithId}
        submitLabel="Save Changes"
        defaultValues={{
          title: project.title,
          description: project.description,
          repoUrl: project.repoUrl || "",
          demoUrl: project.demoUrl || "",
          instructions: project.instructions || "",
          status: project.status,
          visibility: project.visibility,
          concepts: project.concepts.map((c) => c.concept.name).join(", "),
        }}
      />
    </div>
  );
}
