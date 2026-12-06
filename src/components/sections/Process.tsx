import Image from "next/image";
import { homeProcess } from "@/data/home";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Process() {
  return (
    <section className="bg-black py-10 text-white md:py-28">
      <div className="wrap">
        <Reveal>
          <SectionHeading title={homeProcess.title} body={homeProcess.body} light />
        </Reveal>
        <div className="mt-14 space-y-8 md:mt-20 md:space-y-10">
          {homeProcess.steps.map((step, index) => (
            <Reveal key={step.n} delay={index * 0.05}>
              <article className="w-full">
                <div
                  className={`relative h-[210px] w-[190px] overflow-hidden rounded-[18px] md:mr-0 md:h-[460px] md:w-full md:max-w-[340px] md:rounded-[28px] ${
                    ["ml-8", "ml-auto mr-8", "ml-14", "ml-auto mr-6"][index]
                  } ${["md:ml-0", "md:ml-[14%]", "md:ml-[34%]", "md:ml-[54%]"][index]}`}
                >
                  <Image
                    src={step.image}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="340px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
                  <div className="absolute inset-0 flex flex-col justify-between p-3 text-white md:p-6">
                    <p className="font-inter text-[48px] font-bold leading-none md:text-[96px]">
                      {step.n}
                    </p>
                    <div>
                      <h3 className="font-inter text-[16px] font-semibold leading-5 md:text-[22px] md:leading-7">{step.title}</h3>
                      <p className="mt-1 max-w-[160px] font-inter text-[11px] font-medium leading-4 text-white/90 md:mt-2 md:max-w-[240px] md:text-[14px] md:leading-5">
                        {step.text}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
