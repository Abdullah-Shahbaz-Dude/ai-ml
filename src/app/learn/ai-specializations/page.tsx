import { Suspense } from "react";
import AiSpecializationsClient from "./AiSpecializationsClient";

export default function AiSpecializationsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AiSpecializationsClient />
    </Suspense>
  );
}

