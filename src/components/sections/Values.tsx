import Image from "next/image";
import { values } from "@/data/about";
import { Reveal } from "@/components/ui/Reveal";

/** Inline icons. To replace with Figma SVG. */
function ValueIcon({ id }: { id: string }) {
  if (id === "collaboration") {
    return (
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden fill="none">
        <circle cx="16" cy="8" r="3" stroke="#0A0A0A" strokeWidth="1.6" />
        <circle cx="8" cy="20" r="3" stroke="#0A0A0A" strokeWidth="1.6" />
        <circle cx="24" cy="20" r="3" stroke="#0A0A0A" strokeWidth="1.6" />
        <path d="M16 11v4M13.5 16.5 10 18M18.5 16.5 22 18" stroke="#0A0A0A" strokeWidth="1.6" />
      </svg>
    );
  }
  if (id === "innovation") {
    return (
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden fill="none">
        <path d="M16 6a7 7 0 0 0-4 12.7V22h8v-3.3A7 7 0 0 0 16 6Z" stroke="#0A0A0A" strokeWidth="1.6" />
        <path d="M13 25h6M14 28h4" stroke="#0A0A0A" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden fill="none">
      <circle cx="10" cy="16" r="3" stroke="#0A0A0A" strokeWidth="1.6" />
      <circle cx="22" cy="10" r="3" stroke="#0A0A0A" strokeWidth="1.6" />
      <circle cx="22" cy="22" r="3" stroke="#0A0A0A" strokeWidth="1.6" />
      <path d="M13 15.2 19 11.5M13 16.8 19 20.5" stroke="#0A0A0A" strokeWidth="1.6" />
    </svg>
  );
}

export function Values() {
  const [lead, ...rest] = values.items;
  return (
    <section className="bg-cream py-16 md:py-24">
      <Reveal>
        <div className="wrap flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 className="text-[40px] font-bold leading-[1.05] md:text-[56px]">{values.title}</h2>
          <p className="max-w-[280px] text-[14px] leading-5 text-muted md:text-right">{values.body}</p>
        </div>
      </Reveal>
      <div className="wrap mt-10 grid items-start gap-8 lg:grid-cols-2">
        <div className="relative min-h-[280px] overflow-hidden rounded-[20px] md:min-h-[360px]">
          <Image src={values.photo} alt="The Rathermore team" fill className="object-cover" sizes="600px" />
        </div>
        <article>
          <ValueIcon id={lead.id} />
          <h3 className="mt-4 text-[20px] font-semibold leading-7">{lead.title}</h3>
          <p className="mt-3 text-[15px] font-medium leading-6 text-ash">{lead.text}</p>
        </article>
      </div>
      <div className="wrap mt-10 grid gap-10 md:grid-cols-2">
        {rest.map((item) => (
          <article key={item.id}>
            <ValueIcon id={item.id} />
            <h3 className="mt-4 text-[20px] font-semibold leading-7">{item.title}</h3>
            <p className="mt-3 text-[15px] font-medium leading-6 text-ash">{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
