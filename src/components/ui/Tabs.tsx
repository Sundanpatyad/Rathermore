"use client";

/**
 * added — to verify against Figma prototype.
 * Page 3 has Tab / Default and Tab / Active components. Motion between them was not exported.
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
    <div className="flex items-center gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] md:flex-wrap md:justify-center md:overflow-visible [&::-webkit-scrollbar]:hidden">
      {tabs.map((tab) => {
        const on = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`h-11 shrink-0 rounded-pill px-5 font-manrope text-[15px] font-semibold leading-6 transition-colors ${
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
