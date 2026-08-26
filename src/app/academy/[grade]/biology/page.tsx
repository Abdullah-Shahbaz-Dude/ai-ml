import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";

type Props = {
  params: Promise<{ grade: string }>;
};

export default async function AcademyBiologyPage({ params }: Props) {
  const { grade } = await params;

  const modules = getAcademySubjectModules(grade, "biology");

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectKicker="Biology"
      subjectTitle={`Biology (${grade})`}
      modules={modules}
    />
  );
}
