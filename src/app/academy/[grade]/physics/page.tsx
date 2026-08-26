import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";

type Props = {
  params: Promise<{ grade: string }>;
};

export default async function AcademyPhysicsPage({ params }: Props) {
  const { grade } = await params;

  const modules = getAcademySubjectModules(grade, "physics");

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectKicker="Physics"
      subjectTitle={`Physics (${grade})`}
      modules={modules}
    />
  );
}
