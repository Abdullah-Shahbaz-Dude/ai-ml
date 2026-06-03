import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";

type Props = {
  params: Promise<{ grade: string }>;
};

export default async function AcademyMathPage({ params }: Props) {
  const { grade } = await params;

  const modules = getAcademySubjectModules(grade, "math");

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectKicker="Math"
      subjectTitle={`Mathematics (${grade})`}
      modules={modules}
    />
  );
}
