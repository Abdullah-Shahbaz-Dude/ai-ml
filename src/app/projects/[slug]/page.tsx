import PageHero from "@/components/PageHero";
type Props = {
  params: Promise<{ slug: string }>;
};

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  return (
    <>
      <PageHero eyebrow={<>Projects</>} title={slug.replaceAll("-", " ")} subtitle={<>Placeholder. Next step: implement the full Project layout (Problem → Math → Implementation → Interactive demo → What I learned), backed by MDX content and project frontmatter.</>} />
    </>
  );
}

