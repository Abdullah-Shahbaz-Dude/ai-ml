export default function LearnPage() {
  return (
    <CatalogShell
      activeHref="/ai-ml"
      title="Learn"
      subtitle="Learning Paths"
      icon="school"
      contained
      sidebarBackHref="/"
    >
      <LearnLandingClient />
    </CatalogShell>
  );
}

import LearnLandingClient from "./components/LearnLandingClient";
import CatalogShell from "../components/CatalogShell";
