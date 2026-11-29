import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { STORIES } from "@/data/stories";
import { StoryReader } from "./story-reader";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return STORIES.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const story = STORIES.find((s) => s.id === id);
  return story ? { title: story.title, description: story.pages[0] } : { title: "História não encontrada" };
}

export default async function StoryPage({ params }: Props) {
  const { id } = await params;
  const index = STORIES.findIndex((s) => s.id === id);
  if (index < 0) notFound();

  return <StoryReader story={STORIES[index]} nextId={STORIES[(index + 1) % STORIES.length].id} />;
}
