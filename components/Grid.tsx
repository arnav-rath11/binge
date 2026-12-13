import type { Title } from "@/data/titles";
import Card from "./Card";

export default function Grid({ items }: { items: Title[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {items.map((t) => <Card key={t.id} t={t} />)}
    </div>
  );
}
