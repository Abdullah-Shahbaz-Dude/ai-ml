"use client";

import CourseIndexClient, {
  type CourseIndexModule,
} from "../../learn/components/CourseIndexClient";
import { useAcademyHeaderLabel } from "./AcademyShell";

type Props = {
  grade: string;
  subjectTitle: string;
  subjectKicker: string;
  modules: CourseIndexModule[];
};

export default function AcademySubjectIndexClient({
  subjectTitle,
  subjectKicker,
  modules,
}: Props) {
  useAcademyHeaderLabel(
    `${modules.length} ${modules.length === 1 ? "Chapter" : "Chapters"}`,
  );

  return (
    <CourseIndexClient
      sidebarKicker={subjectKicker}
      sidebarTitle={subjectTitle}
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
      courseMetaKickerLeft=""
      courseMetaKickerRight=""
      courseTitle=""
      courseDescription=""
      modules={modules}
      sidebarFullHeight
      sectionTitle
      moduleColumns={2}
    />
  );
}
