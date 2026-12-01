import { awards } from "@/data/home";
import { LogoTile } from "@/components/ui/LogoTile";
import { Reveal } from "@/components/ui/Reveal";

export function Awards() {
  return (
    <section className="bg-cream py-10 md:py-28">
      <Reveal>
        <div className="wrap text-center">
          <p className="text-[16px] font-medium leading-6">{awards.eyebrow}</p>
          <h2 className="mt-3 text-[40px] font-semibold leading-[1.1] md:text-[56px] md:leading-[64px]">
            {awards.title}
          </h2>
        </div>
      </Reveal>
      <div className="wrap mt-12 grid grid-cols-3 gap-3 md:grid-cols-6 md:gap-4">
        {awards.icons.map((icon) => (
          <LogoTile key={icon.src} src={icon.src} alt={icon.alt} />
        ))}
      </div>
    </section>
  );
}
