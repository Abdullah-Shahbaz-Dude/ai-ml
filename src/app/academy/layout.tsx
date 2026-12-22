import AcademyChrome from "./components/AcademyChrome";
import AcademyProgressTracker from "./components/AcademyProgressTracker";

export default function AcademyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AcademyChrome>
      <AcademyProgressTracker />
      {children}
    </AcademyChrome>
  );
}
