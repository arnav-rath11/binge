import { profiles } from "@/data/titles";

const colours = ["#ffc25c", "#7ad7f0", "#7ee2a8", "#c3a6ff"];

export default function Avatar({ id, name, className = "h-8 w-8 text-sm" }: { id: string; name: string; className?: string }) {
  const index = profiles.findIndex((p) => p.id === id);
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-full font-bold text-ink ${className}`}
      style={{ background: colours[index % colours.length] ?? "#b4b0d0" }}>
      {name.slice(0, 1)}
    </span>
  );
}
