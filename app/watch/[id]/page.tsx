import { notFound } from "next/navigation";
import Watch from "@/components/Watch";
import { getTitle, titles } from "@/data/titles";

export const dynamicParams = false;
export const generateStaticParams = () => titles.map((t) => ({ id: t.id }));

export default async function WatchPage({ params }: { params: Promise<{ id: string }> }) {
  const t = getTitle((await params).id);
  if (!t) notFound();
  return <Watch key={t.id} t={t} />;
}
