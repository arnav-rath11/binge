import { notFound } from "next/navigation";
import { getTitle, titles } from "@/data/titles";
import TitleDetail from "@/components/TitleDetail";

export const dynamicParams = false;
export const generateStaticParams = () => titles.map((t) => ({ id: t.id }));

export default async function TitlePage({ params }: { params: Promise<{ id: string }> }) {
  const t = getTitle((await params).id);
  if (!t) notFound();
  return <TitleDetail t={t} />;
}
