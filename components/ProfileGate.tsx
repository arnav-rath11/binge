"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { signInQuietly } from "@/lib/firebase";
import { useProfile } from "@/lib/storage";
import Skeleton from "./Skeleton";

export default function ProfileGate({ children }: { children: React.ReactNode }) {
  const profile = useProfile();
  const router = useRouter();
  useEffect(() => {
    if (profile === null) router.replace("/profiles");
    else if (profile) void signInQuietly();
  }, [profile, router]);
  return profile ? <>{children}</> : <Skeleton />;
}
