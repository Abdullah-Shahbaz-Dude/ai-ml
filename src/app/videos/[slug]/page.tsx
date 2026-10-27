import PageHero from "@/components/PageHero";
type Props = {
  params: Promise<{ slug: string }>;
};

export default async function VideoPage({ params }: Props) {
  const { slug } = await params;
  return (
    <>
      <PageHero eyebrow={<>Videos</>} title={slug.replaceAll("-", " ")} subtitle={<>Placeholder. Next step: render from MDX and embed YouTube (or local) video with a consistent layout.</>} />
    </>
  );
}

