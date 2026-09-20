import AcademyShell from "../academy/components/AcademyShell";

export default function LearnLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AcademyShell
      section="learn"
      brandLabel="Learn"
      brandHref="/ai-ml"
      showGradeNav={false}
    >
      {children}
    </AcademyShell>
  );
}
