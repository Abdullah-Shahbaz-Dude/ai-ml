import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";

type Props = {
  params: Promise<{ grade: string }>;
};

export default async function AcademyComputerPage({ params }: Props) {
  const { grade } = await params;

  const modules = getAcademySubjectModules(grade, "computer");

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectKicker="Computer"
      subjectTitle={`Computer (${grade})`}
      modules={modules}
    />
  );
}
