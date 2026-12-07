import * as React from "react";
import Link from "next/link";

export interface BreadcrumbItem {
  label: string;
  href: string;
}

interface BreadCrumbsProps {
  items: BreadcrumbItem[];
}

export default function BreadCrumbs({ items }: BreadCrumbsProps) {
  if (!items || items.length === 0) return null;

  return (
    <nav className="mb-3.5 flex flex-wrap items-center gap-1.5 text-[11px] font-bold tracking-wider text-neutral-500 sm:mb-5 sm:gap-2 sm:text-xs">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;

        return (
          <React.Fragment key={`breadcrumb-${idx}`}>
            {idx > 0 && <span className="text-neutral-300">/</span>}
            <Link
              href={item.href}
              className={
                isLast
                  ? "pointer-events-none max-w-50 truncate rounded-md bg-neutral-900 px-2 py-0.5 text-white min-[400px]:max-w-65 sm:max-w-sm md:max-w-md lg:max-w-lg"
                  : "whitespace-nowrap transition-colors hover:text-(--primaryCus)"
              }
            >
              {item.label}
            </Link>
          </React.Fragment>
        );
      })}
    </nav>
  );
}
