import Image from "next/image";
import { awards } from "@/data/home";
import { aboutAwards } from "@/data/about";
import { LogoTile } from "@/components/ui/LogoTile";

export function AboutAwards() {
  return (
    <section className="relative overflow-hidden bg-black py-20 text-white md:py-28">
      <Image src={aboutAwards.image} alt="" fill className="object-cover" sizes="100vw" />
      <div className="absolute inset-0 bg-black/35" />
      <div className="relative">
        <div className="wrap text-center">
          <p className="text-[16px] font-medium">{awards.eyebrow}</p>
          <h2 className="mt-3 text-[40px] font-semibold leading-[1.05] md:text-[64px] md:leading-[70px]">
            {awards.title}
          </h2>
        </div>
        <div className="wrap mt-12 grid grid-cols-3 gap-3 md:grid-cols-6 md:gap-4">
          {awards.icons.map((icon) => (
            <LogoTile key={icon.src} src={icon.src} alt={icon.alt} />
          ))}
        </div>
      </div>
    </section>
  );
}
