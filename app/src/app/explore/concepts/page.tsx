import { ConceptGraph } from "@/components/concept-graph";

export default function ConceptsExplorePage() {
  return (
    <div>
      <div className="px-6 py-4 border-b">
        <h1 className="text-xl font-bold">Concept Graph</h1>
        <p className="text-sm text-muted-foreground">
          Explore how concepts and projects are connected. Search for a topic to zoom in.
        </p>
      </div>
      <ConceptGraph />
    </div>
  );
}
