import { Suspense } from "react";
import CatalogShell from "../components/CatalogShell";
import { LabExplorer } from "./LabExplorer";

export default function AiLabPage() {
  return (
    <CatalogShell
      activeHref="/ai-lab"
      title="AI Lab"
      subtitle="Workstations & Experiments"
      icon="science"
    >
      <Suspense
        fallback={
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          </div>
        }
      >
        <LabExplorer />
      </Suspense>
    </CatalogShell>
  );
}
