import Image from "next/image";
import { hero } from "@/data/home";
import { Reveal } from "@/components/ui/Reveal";

export function Statement() {
  return (
    <section className="bg-cream py-8 md:py-12">
      <Reveal>
        <div className="relative mx-auto h-[148px] w-[min(1876px,calc(100%-28px))] overflow-hidden rounded-[28px] bg-black md:h-[313px] md:rounded-[40px]">
          <Image
            src={hero.glow}
            alt=""
            fill
            className="object-cover object-left"
            sizes="1680px"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/40 to-black" />
          <p className="relative ml-auto flex h-full max-w-[760px] items-center px-6 py-8 text-center text-[15px] font-medium leading-6 text-white md:px-12 md:text-[22px] md:leading-[34px]">
            {hero.statement}
          </p>
        </div>
      </Reveal>
    </section>
  );
}
