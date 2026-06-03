import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";

type Props = {
  params: Promise<{ grade: string }>;
};

export default async function AcademyPhysicsPage({ params }: Props) {
  const { grade } = await params;

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectKicker="Physics"
      subjectTitle={`Physics (${grade})`}
      modules={[
        {
          numberLabel: "01",
          title: "Foundations",
          open: true,
          lessons: [
            {
              label: "LESSON 1.1",
              title: "Introduction",
              href: `/academy/${grade}/physics/foundations/introduction`,
            },
            {
              label: "LESSON 1.2",
              title: "Units & Measurements",
              href: `/academy/${grade}/physics/foundations/units-and-measurements`,
            },
          ],
        },
        {
          numberLabel: "02",
          title: "Core Concepts",
          lessons: [
            {
              label: "LESSON 2.1",
              title: "Motion Basics",
              href: `/academy/${grade}/physics/core-concepts/motion-basics`,
            },
            {
              label: "LESSON 2.2",
              title: "Force & Laws",
              href: `/academy/${grade}/physics/core-concepts/force-and-laws`,
            },
          ],
        },
      ]}
    />
  );
}
