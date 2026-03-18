"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), {
  ssr: false,
});

type Node = {
  id: string;
  name: string;
  type: "concept" | "project";
  slug: string;
  x?: number;
  y?: number;
};

type Link = {
  source: string | Node;
  target: string | Node;
  type: "tagged" | "related";
};

export function ConceptGraph() {
  const router = useRouter();
  const [data, setData] = useState<{ nodes: Node[]; links: Link[] }>({
    nodes: [],
    links: [],
  });
  const [search, setSearch] = useState("");
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const containerRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<any>(null);

  useEffect(() => {
    fetch("/api/graph/concepts")
      .then((r) => r.json())
      .then(setData);
  }, []);

  useEffect(() => {
    function handleResize() {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    }
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Focus on searched concept
  useEffect(() => {
    if (!search || !graphRef.current) return;
    const match = data.nodes.find(
      (n) =>
        n.type === "concept" &&
        n.name.toLowerCase().includes(search.toLowerCase())
    );
    if (match && match.x !== undefined && match.y !== undefined) {
      graphRef.current.centerAt(match.x, match.y, 500);
      graphRef.current.zoom(3, 500);
    }
  }, [search, data.nodes]);

  const handleNodeClick = useCallback(
    (node: any) => {
      if (node.type === "concept") {
        router.push(`/concepts/${node.slug}`);
      } else {
        router.push(`/projects/${node.slug}`);
      }
    },
    [router]
  );

  const nodeColor = useCallback((node: any) => {
    return node.type === "concept" ? "#6366f1" : "#10b981";
  }, []);

  const nodeSize = useCallback((node: any) => {
    return node.type === "concept" ? 6 : 4;
  }, []);

  const linkColor = useCallback((link: any) => {
    return link.type === "related" ? "#6366f1" : "#d1d5db";
  }, []);

  const nodeLabel = useCallback((node: any) => {
    return `${node.name} (${node.type})`;
  }, []);

  return (
    <div ref={containerRef} className="relative h-[calc(100vh-8rem)] w-full">
      <div className="absolute top-4 left-4 z-10">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search concepts..."
          className="rounded-md border bg-background px-3 py-2 text-sm shadow-sm w-64"
        />
      </div>
      <div className="absolute top-4 right-4 z-10 flex gap-3 text-xs">
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-full bg-[#6366f1]" />
          Concept
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-full bg-[#10b981]" />
          Project
        </span>
      </div>
      {data.nodes.length > 0 && (
        <ForceGraph2D
          ref={graphRef}
          graphData={data}
          width={dimensions.width}
          height={dimensions.height}
          nodeColor={nodeColor}
          nodeVal={nodeSize}
          nodeLabel={nodeLabel}
          linkColor={linkColor}
          linkDirectionalArrowLength={0}
          linkWidth={1}
          onNodeClick={handleNodeClick}
          cooldownTicks={100}
          nodeCanvasObjectMode={() => "after"}
          nodeCanvasObject={(node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
            const label = node.name;
            const fontSize = 12 / globalScale;
            ctx.font = `${fontSize}px Sans-Serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = node.type === "concept" ? "#6366f1" : "#10b981";
            if (globalScale > 1.5) {
              ctx.fillText(label, node.x!, node.y! + 8 / globalScale);
            }
          }}
        />
      )}
    </div>
  );
}
