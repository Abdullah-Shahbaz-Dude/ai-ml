export default function LearnPage() {
  return (
    <CatalogShell
      activeHref="/learn"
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
