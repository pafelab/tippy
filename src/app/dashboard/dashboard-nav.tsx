"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function DashboardNav({ slug }: { slug?: string }) {
  const pathname = usePathname();

  const links = [
    { name: "Overview", href: "/dashboard" },
    { name: "Settings", href: "/dashboard/settings" },
  ];

  return (
    <nav className="flex items-center gap-1 sm:gap-2">
      {links.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`px-3 py-2 text-sm font-semibold rounded-xl transition-all duration-200 ${
              isActive
                ? "bg-brand/10 text-brand"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60"
            }`}
          >
            {link.name}
          </Link>
        );
      })}
      {slug && (
        <a
          href={`/${slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-3 py-2 text-sm font-semibold text-slate-600 hover:text-slate-950 hover:bg-slate-100/60 rounded-xl transition-all duration-200"
        >
          <span>My Page</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-3.5 w-3.5 text-slate-400"
          >
            <path
              fillRule="evenodd"
              d="M4.25 5.5a.75.75 0 0 0-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 0 0 .75-.75v-4a.75.75 0 0 1 1.5 0v4A2.25 2.25 0 0 1 12.75 17h-8.5A2.25 2.25 0 0 1 2 14.75v-8.5A2.25 2.25 0 0 1 4.25 4h4a.75.75 0 0 1 0 1.5h-4Z"
              clipRule="evenodd"
            />
            <path
              fillRule="evenodd"
              d="M12.5 2.25a.75.75 0 0 1 .75-.75h4.75a.75.75 0 0 1 .75.75v4.75a.75.75 0 0 1-1.5 0V3.81L11.03 10.03a.75.75 0 0 1-1.06-1.06L16.19 3h-2.94a.75.75 0 0 1-.75-.75Z"
              clipRule="evenodd"
            />
          </svg>
        </a>
      )}
    </nav>
  );
}
