"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useProfile } from "@/lib/storage";
import Avatar from "./Avatar";
import { FilmIcon, GearIcon, HomeIcon, InfoIcon, ListIcon, SearchIcon, SwapIcon, UserIcon } from "./Icons";
import Wordmark from "./Wordmark";

const links = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/movies", label: "Movies", Icon: FilmIcon },
];
const menuItems = [
  { href: "/profile", label: "Profile", Icon: UserIcon },
  { href: "/my-list", label: "My List", Icon: ListIcon },
  { href: "/settings", label: "Settings", Icon: GearIcon },
  { href: "/about", label: "About and credits", Icon: InfoIcon },
  { href: "/profiles", label: "Switch profile", Icon: SwapIcon },
];

export default function TopNav() {
  const path = usePathname();
  const router = useRouter();
  const profile = useProfile();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    setQuery(path === "/search" ? (new URLSearchParams(window.location.search).get("q") ?? "") : "");
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !menu.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", close);
    };
  }, [open]);

  const search = (value: string) => {
    setQuery(value);
    const url = `/search?q=${encodeURIComponent(value)}`;
    if (path === "/search") router.replace(url, { scroll: false });
    else router.push(url);
  };

  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-white/10 bg-ink/85 px-4 py-3 backdrop-blur-lg sm:px-10">
      <Link href="/" aria-label="Binge home" className="mr-2 rounded-lg">
        <Wordmark />
      </Link>
      <div className="order-3 flex w-full min-w-0 items-center gap-2 md:order-none md:w-auto md:flex-1">
        <label className="relative min-w-0 flex-1 md:max-w-sm">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
          <input type="search" value={query} onChange={(e) => search(e.target.value)} placeholder="Search films" aria-label="Search titles"
            className="w-full rounded-full border border-line bg-panel py-2 pl-10 pr-4 text-sm placeholder:text-mist" />
        </label>
        <nav className="flex gap-1.5" aria-label="Main">
          {links.map(({ href, label, Icon }) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
              className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition sm:px-4 ${path === href ? "bg-cream text-ink" : "text-mist hover:bg-panel hover:text-cream"}`}>
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="relative ml-auto" ref={menu}>
        <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Profile menu" className="flex items-center rounded-full ring-2 ring-white/20 hover:ring-violet">
          <Avatar id={profile?.id ?? ""} name={profile?.name ?? "?"} className="h-9 w-9 text-base" />
        </button>
        {open && (
          <div className="absolute right-0 mt-3 w-56 overflow-hidden rounded-2xl border border-line bg-panel py-2 shadow-2xl shadow-black/60">
            {profile && (
              <p className="flex items-center gap-3 border-b border-line px-4 pb-3 pt-1 font-semibold">
                <Avatar id={profile.id} name={profile.name} /> {profile.name}
              </p>
            )}
            {menuItems.map(({ href, label, Icon }) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-line/70">
                <Icon className="h-4 w-4 text-mist" /> {label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
