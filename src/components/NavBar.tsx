"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "TODAY" },
  { href: "/recruits", label: "RECRUITS" },
  { href: "/week", label: "WEEK" },
  { href: "/month", label: "MONTH" },
  { href: "/ninety", label: "90D" },
];

export function NavBar() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-smoke bg-ink/95 backdrop-blur">
      <div className="mx-auto grid max-w-3xl grid-cols-5">
        {TABS.map((t) => {
          const active = pathname === t.href || (t.href !== "/" && pathname.startsWith(t.href));
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`flex h-16 flex-col items-center justify-center font-display text-[10px] font-bold tracking-widest transition-colors ${
                active ? "text-blood" : "text-zinc-500 hover:text-bone"
              }`}
            >
              <span className={`mb-1 h-1 w-6 rounded-full ${active ? "bg-blood" : "bg-transparent"}`} />
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
