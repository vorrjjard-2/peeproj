import { RemixGraph } from "@/components/remix-graph";

export default function RemixExplorePage() {
  return (
    <div>
      <div className="px-6 py-4 border-b">
        <h1 className="text-xl font-bold">Remix Graph</h1>
        <p className="text-sm text-muted-foreground">
          See how projects inspire and remix each other. Arrows point from original to remix.
        </p>
      </div>
      <RemixGraph />
    </div>
  );
}
