import AcademyChrome from "./components/AcademyChrome";

export default function AcademyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AcademyChrome>{children}</AcademyChrome>;
}
