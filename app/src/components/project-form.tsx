"use client";

import { Button } from "@/components/ui/button";

type ProjectFormProps = {
  action: (formData: FormData) => void;
  defaultValues?: {
    title?: string;
    description?: string;
    repoUrl?: string;
    demoUrl?: string;
    instructions?: string;
    status?: string;
    visibility?: string;
    concepts?: string;
  };
  submitLabel: string;
};

export function ProjectForm({
  action,
  defaultValues = {},
  submitLabel,
}: ProjectFormProps) {
  return (
    <form action={action} className="space-y-6">
      <div>
        <label htmlFor="title" className="block text-sm font-medium mb-1">
          Title *
        </label>
        <input
          id="title"
          name="title"
          required
          maxLength={100}
          defaultValue={defaultValues.title}
          className="w-full rounded-md border px-3 py-2 text-sm"
          placeholder="My Awesome Project"
        />
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium mb-1"
        >
          Description * (Markdown)
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={8}
          defaultValue={defaultValues.description}
          className="w-full rounded-md border px-3 py-2 text-sm font-mono"
          placeholder="Describe your project..."
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="repoUrl" className="block text-sm font-medium mb-1">
            Repository URL
          </label>
          <input
            id="repoUrl"
            name="repoUrl"
            type="url"
            defaultValue={defaultValues.repoUrl}
            className="w-full rounded-md border px-3 py-2 text-sm"
            placeholder="https://github.com/..."
          />
        </div>
        <div>
          <label htmlFor="demoUrl" className="block text-sm font-medium mb-1">
            Demo URL
          </label>
          <input
            id="demoUrl"
            name="demoUrl"
            type="url"
            defaultValue={defaultValues.demoUrl}
            className="w-full rounded-md border px-3 py-2 text-sm"
            placeholder="https://..."
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="instructions"
          className="block text-sm font-medium mb-1"
        >
          Replication Instructions (Markdown)
        </label>
        <textarea
          id="instructions"
          name="instructions"
          rows={5}
          defaultValue={defaultValues.instructions}
          className="w-full rounded-md border px-3 py-2 text-sm font-mono"
          placeholder="How to run this project..."
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="status" className="block text-sm font-medium mb-1">
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={defaultValues.status || "IDEA"}
            className="w-full rounded-md border px-3 py-2 text-sm"
          >
            <option value="IDEA">Idea</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="visibility"
            className="block text-sm font-medium mb-1"
          >
            Visibility
          </label>
          <select
            id="visibility"
            name="visibility"
            defaultValue={defaultValues.visibility || "PUBLIC"}
            className="w-full rounded-md border px-3 py-2 text-sm"
          >
            <option value="PUBLIC">Public</option>
            <option value="UNLISTED">Unlisted</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="concepts" className="block text-sm font-medium mb-1">
          Concepts (comma-separated)
        </label>
        <input
          id="concepts"
          name="concepts"
          defaultValue={defaultValues.concepts}
          className="w-full rounded-md border px-3 py-2 text-sm"
          placeholder="react, websockets, real-time"
        />
      </div>

      <Button type="submit" className="w-full">
        {submitLabel}
      </Button>
    </form>
  );
}
