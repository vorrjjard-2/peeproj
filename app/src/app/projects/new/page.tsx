import { createProject } from "@/lib/actions/project";
import { ProjectForm } from "@/components/project-form";

export default function NewProjectPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-2xl font-bold mb-6">Create a New Project</h1>
      <ProjectForm action={createProject} submitLabel="Create Project" />
    </div>
  );
}
