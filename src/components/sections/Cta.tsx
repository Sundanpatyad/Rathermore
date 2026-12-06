import Image from "next/image";
import { cta } from "@/data/home";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

export function Cta() {
  return (
    <section className="bg-transparent pb-20 pt-6 md:pb-28">
      <Reveal>
        <div className="wrap flex flex-col items-center text-center">
          <Image
            src={cta.image}
            alt=""
            width={321}
            height={323}
            className="rm-spin h-[160px] w-[160px] object-contain md:h-[200px] md:w-[200px]"
          />
          <h2 className="mt-8 text-[36px] font-bold leading-[1.1] md:text-[56px] md:leading-[64px]">
            {cta.title}
          </h2>
          <p className="mt-4 text-[16px] font-medium leading-6 text-muted">{cta.body}</p>
          <div className="mt-6">
            <Button href="/contact" variant="cta">
              Contact Us
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
