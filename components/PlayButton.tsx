"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { pressPlay } from "@/lib/session";
import { PlayIcon } from "./Icons";

interface Props {
  id: string;
  startOver?: boolean;
  className?: string;
  label?: string;
  children?: React.ReactNode;
}

export default function PlayButton({ id, startOver, className = "btn-primary", label, children }: Props) {
  const router = useRouter();
  useEffect(() => router.prefetch(`/watch/${id}`), [router, id]);
  return (
    <button type="button" className={className} aria-label={label}
      onClick={() => {
        pressPlay(id, startOver);
        router.push(`/watch/${id}`);
      }}>
      {children ?? <><PlayIcon /> Play</>}
    </button>
  );
}
