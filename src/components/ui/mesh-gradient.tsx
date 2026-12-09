import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Site-wide background: a soft mesh gradient, warm white with a few large blurred washes of the brand
 * orange, peach and a cool grey-blue that drift very slowly. Fixed behind everything, no pointer work,
 * so it costs nothing while scrolling. Colours come from CSS variables, so the dark theme gets its own.
 */
export default function MeshGradient({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <div className={cn("relative min-h-screen w-full overflow-x-clip bg-[var(--rm-page)]", className)}>
      <div aria-hidden className="rm-mesh pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <span className="rm-mesh-blob rm-mesh-a" />
        <span className="rm-mesh-blob rm-mesh-b" />
        <span className="rm-mesh-blob rm-mesh-c" />
        <span className="rm-mesh-blob rm-mesh-d" />
        <span className="rm-mesh-grain" />
      </div>
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}
