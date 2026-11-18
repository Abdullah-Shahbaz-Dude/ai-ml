import { redirect } from "next/navigation";

type Props = {
  params: Promise<{ subject: string }>;
};

export default async function SubjectConceptsPage({ params }: Props) {
  const { subject } = await params;
  redirect(`/concepts?subject=${subject}`);
}
