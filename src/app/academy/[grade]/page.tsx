import { redirect } from "next/navigation";

type Props = {
  params: Promise<{ grade: string }>;
};

export default async function AcademyGradeRedirectPage({ params }: Props) {
  const { grade } = await params;
  redirect(`/academy?grade=${encodeURIComponent(grade)}`);
}
