"use client";

import type { DataSource } from "@/lib/types";

export function StatusBadge({
  source,
  label,
}: {
  source: DataSource;
  label?: string;
}) {
  const isLive = source === "live";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase ${
        isLive
          ? "bg-[#e6f0ec] text-[#225547] border border-[#bfd7ce]"
          : "bg-[#f8efe1] text-[#8a5713] border border-[#ead4b2]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isLive ? "bg-[#2f6f5e]" : "bg-[#d98a1f]"
        }`}
      />
      {label ?? (isLive ? "Live Sarvam API" : "Sample Preview")}
    </span>
  );
}
