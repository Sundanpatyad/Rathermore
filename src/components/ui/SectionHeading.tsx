export function SectionHeading({
  eyebrow,
  title,
  body,
  light = false,
  align = "between",
}: {
  eyebrow?: string;
  title: string;
  body?: string;
  light?: boolean;
  align?: "between" | "center";
}) {
  const color = light ? "text-white" : "text-ink";
  const muted = light ? "text-white/70" : "text-muted";
  if (align === "center") {
    return (
      <div className={`mx-auto max-w-[760px] text-center ${color}`}>
        {eyebrow ? (
          <p className={`text-[16px] font-medium leading-6 ${muted}`}>{eyebrow}</p>
        ) : null}
        <h2 className="mt-3 text-[40px] font-bold leading-[1.1] tracking-normal md:text-[64px] md:leading-[70.4px]">
          {title}
        </h2>
        {body ? (
          <p className={`mx-auto mt-4 max-w-[520px] text-[16px] leading-6 md:text-[18px] md:leading-7 ${muted}`}>
            {body}
          </p>
        ) : null}
      </div>
    );
  }
  return (
    <div className={`flex items-start justify-between gap-4 md:items-end ${color}`}>
      <h2 className="max-w-[200px] text-[28px] font-bold leading-[1.05] tracking-normal md:max-w-[520px] md:text-[56px] md:leading-[60px]">
        {title}
      </h2>
      {body ? (
        <p className={`max-w-[150px] text-right text-[11px] leading-4 md:max-w-[360px] md:text-[15px] md:leading-6 ${muted}`}>
          {body}
        </p>
      ) : null}
    </div>
  );
}
