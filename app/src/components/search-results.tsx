"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

type Project = {
  id: string;
  title: string;
  slug: string;
  description: string;
  status: string;
  owner: { id: string; name: string | null };
  concepts: { concept: { id: string; name: string; slug: string } }[];
  _count: { upvotes: number };
};

export function SearchResults() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);

  const q = searchParams.get("q") || "";
  const status = searchParams.get("status") || "";
  const concept = searchParams.get("concept") || "";
  const sort = searchParams.get("sort") || "recent";

  const fetchResults = useCallback(async () => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (concept) params.set("concept", concept);
    if (sort) params.set("sort", sort);

    if (!q && !concept) {
      setProjects([]);
      return;
    }

    setLoading(true);
    const res = await fetch(`/api/search?${params}`);
    const data = await res.json();
    setProjects(data.projects);
    setLoading(false);
  }, [q, status, concept, sort]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/search?${params}`);
  }

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={status}
          onChange={(e) => updateParam("status", e.target.value)}
          className="rounded-md border px-3 py-1.5 text-sm"
        >
          <option value="">All statuses</option>
          <option value="IDEA">Idea</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="ARCHIVED">Archived</option>
        </select>

        <select
          value={sort}
          onChange={(e) => updateParam("sort", e.target.value)}
          className="rounded-md border px-3 py-1.5 text-sm"
        >
          <option value="recent">Most Recent</option>
          <option value="upvotes">Most Upvotes</option>
        </select>

        {concept && (
          <button
            onClick={() => updateParam("concept", "")}
            className="rounded-full bg-secondary px-3 py-1 text-xs flex items-center gap-1"
          >
            concept: {concept} <span className="text-muted-foreground">✕</span>
          </button>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <p className="text-sm text-muted-foreground">Searching...</p>
      ) : projects.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {q || concept ? "No projects found." : "Enter a search term to find projects."}
        </p>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {projects.length} result{projects.length !== 1 ? "s" : ""}
          </p>
          {projects.map((project) => (
            <Link
              key={project.id}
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
                  {project.concepts.map(({ concept: c }) => (
                    <span
                      key={c.id}
                      className="rounded-full bg-secondary px-2 py-0.5 text-xs"
                    >
                      {c.name}
                    </span>
                  ))}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
