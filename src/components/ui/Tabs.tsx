"use client";

/**
 * Full-width equal tabs — left-to-right end to end across the FAQ/content row.
 */
export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: string; label: string }[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div
      className="grid w-full gap-2 md:gap-3"
      style={{ gridTemplateColumns: `repeat(${Math.max(1, tabs.length)}, minmax(0, 1fr))` }}
    >
      {tabs.map((tab) => {
        const on = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`h-11 w-full min-w-0 truncate rounded-pill px-1.5 font-manrope text-[13px] font-semibold leading-6 transition-colors min-[400px]:px-3 min-[400px]:text-[14px] md:px-5 md:text-[15px] ${
              on ? "bg-ink text-white" : "bg-white text-ink hover:bg-soft"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
