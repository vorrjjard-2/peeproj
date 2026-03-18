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
  slug: string;
  x?: number;
  y?: number;
};

type Link = {
  source: string | Node;
  target: string | Node;
  isPrimary: boolean;
};

export function RemixGraph() {
  const router = useRouter();
  const [data, setData] = useState<{ nodes: Node[]; links: Link[] }>({
    nodes: [],
    links: [],
  });
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/graph/remix")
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

  const handleNodeClick = useCallback(
    (node: any) => {
      router.push(`/projects/${node.slug}`);
    },
    [router]
  );

  const linkColor = useCallback((link: any) => {
    return link.isPrimary ? "#f59e0b" : "#d1d5db";
  }, []);

  return (
    <div ref={containerRef} className="relative h-[calc(100vh-8rem)] w-full">
      <div className="absolute top-4 right-4 z-10 flex gap-3 text-xs">
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-6 border-t-2 border-[#f59e0b]" />
          Primary remix
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-6 border-t-2 border-[#d1d5db]" />
          Inspiration
        </span>
      </div>
      {data.nodes.length > 0 ? (
        <ForceGraph2D
          graphData={data}
          width={dimensions.width}
          height={dimensions.height}
          nodeColor={() => "#6366f1"}
          nodeVal={4}
          nodeLabel={(node: any) => node.name}
          linkColor={linkColor}
          linkDirectionalArrowLength={4}
          linkDirectionalArrowRelPos={1}
          linkWidth={(link: any) => (link.isPrimary ? 2 : 1)}
          onNodeClick={handleNodeClick}
          cooldownTicks={100}
          nodeCanvasObjectMode={() => "after"}
          nodeCanvasObject={(node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
            const fontSize = 12 / globalScale;
            ctx.font = `${fontSize}px Sans-Serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "#6366f1";
            if (globalScale > 1.5) {
              ctx.fillText(node.name, node.x!, node.y! + 8 / globalScale);
            }
          }}
        />
      ) : (
        <div className="flex h-full items-center justify-center text-muted-foreground">
          No remix connections yet.
        </div>
      )}
    </div>
  );
}
