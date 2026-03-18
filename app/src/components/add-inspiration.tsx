"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { addInspiration, searchProjects } from "@/lib/actions/remix";

type Project = { id: string; title: string; slug: string };

export function AddInspiration({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Project[]>([]);
  const [isPending, startTransition] = useTransition();

  function handleSearch(value: string) {
    setQuery(value);
    if (value.length < 2) {
      setResults([]);
      return;
    }
    startTransition(async () => {
      const projects = await searchProjects(value);
      setResults(projects.filter((p) => p.id !== projectId));
    });
  }

  function handleSelect(sourceProjectId: string) {
    startTransition(async () => {
      await addInspiration(projectId, sourceProjectId);
      setOpen(false);
      setQuery("");
      setResults([]);
      window.location.reload();
    });
  }

  if (!open) {
    return (
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        + Add Inspiration
      </Button>
    );
  }

  return (
    <div className="mt-2 rounded-md border p-3 space-y-2">
      <input
        type="text"
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        placeholder="Search for a project..."
        className="w-full rounded-md border px-3 py-2 text-sm"
        autoFocus
      />
      {results.length > 0 && (
        <ul className="space-y-1">
          {results.map((project) => (
            <li key={project.id}>
              <button
                onClick={() => handleSelect(project.id)}
                disabled={isPending}
                className="w-full text-left text-sm px-2 py-1 rounded hover:bg-secondary"
              >
                {project.title}
              </button>
            </li>
          ))}
        </ul>
      )}
      <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
        Cancel
      </Button>
    </div>
  );
}
