import { aboutHero } from "@/data/about";

export function AboutHero() {
  return (
    <section className="bg-cream pb-8 pt-16 md:pb-4 md:pt-24">
      <div className="wrap grid items-start gap-6 md:grid-cols-[140px_minmax(0,760px)] md:gap-10">
        <p className="text-[15px] font-medium leading-6 text-muted">{aboutHero.label}</p>
        <h1 className="text-[26px] font-semibold leading-[1.25] tracking-normal md:text-[32px] md:leading-[40px]">
          {aboutHero.body}
        </h1>
      </div>
    </section>
  );
}
