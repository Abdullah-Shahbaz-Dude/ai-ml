"use client";

import CourseIndexClient, {
  type CourseIndexModule,
} from "../../learn/components/CourseIndexClient";

type Props = {
  grade: string;
  subjectTitle: string;
  subjectKicker: string;
  modules: CourseIndexModule[];
};

export default function AcademySubjectIndexClient({
  grade,
  subjectTitle,
  subjectKicker,
  modules,
}: Props) {
  return (
    <CourseIndexClient
      sidebarKicker={subjectKicker}
      sidebarTitle="Module Index"
      progressPct={0}
      sidebarNav={[
        {
          label: "Syllabus",
          icon: "menu_book",
          href: "/academy",
          active: true,
        },
        { label: "Lectures", icon: "video_library", href: "/academy" },
        { label: "Labs", icon: "terminal", href: "/academy" },
        { label: "Quizzes", icon: "quiz", href: "/academy" },
        { label: "Resources", icon: "folder_open", href: "/academy" },
      ]}
      courseMetaKickerLeft="Academic Track"
      courseMetaKickerRight={`${grade} • ${modules.reduce((acc, m) => acc + m.lessons.length, 0)} Lessons`}
      courseTitle={subjectTitle}
      courseDescription="Complete theory, chapter-wise practice, and solved questions."
      modules={modules}
    />
  );
}
