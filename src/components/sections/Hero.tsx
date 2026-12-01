import Image from "next/image";
import { hero } from "@/data/home";
import { Button } from "@/components/ui/Button";

export function Hero() {
  return (
    <section className="pt-[27px]">
      <div className="wrap-wide flex items-end justify-between px-1">
        <p className="text-[18px] font-semibold leading-6 tracking-normal md:text-[22px]">{hero.year}</p>
        <p className="text-[18px] font-semibold uppercase leading-6 tracking-[0.08em] md:text-[22px]">
          {hero.kicker}
        </p>
      </div>
      <div className="relative mx-auto mt-2 h-[18vw] min-h-[92px] w-[min(1840px,calc(100%-16px))] max-h-[280px] md:mt-1 md:h-[210px] md:max-h-none lg:h-[280px]">
        <Image
          src={hero.wordmark}
          alt="Marketing"
          fill
          priority
          className="object-contain object-center"
          sizes="100vw"
        />
      </div>
      <div className="relative mt-2 h-[210px] w-full overflow-hidden md:h-auto md:min-h-[560px] lg:h-[620px]">
        <Image
          src={hero.portrait}
          alt="Portrait in red light"
          fill
          priority
          className="object-cover object-[70%_30%] md:object-[70%_center]"
          sizes="100vw"
        />
        <div className="relative hidden h-full min-h-[560px] flex-col justify-between px-5 py-6 md:flex md:px-12 md:py-8 lg:h-[620px] lg:px-16">
          <div className="grid grid-cols-3 gap-3 text-white">
            {hero.points.map((point) => (
              <div key={point.title} className={point.title === "One" ? "text-center" : point.title === "Zero" ? "text-right" : ""}>
                <p className="text-[16px] font-semibold leading-6 md:text-[20px]">{point.title}</p>
                <p className="text-[12px] font-medium leading-4 text-white/85 md:text-[14px] md:leading-5">
                  {point.text}
                </p>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-[460px]">
              <p className="text-[14px] font-medium leading-5 text-white md:text-[16px] md:leading-6">
                {hero.body}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button href="/#contact" variant="white">
                  Start your project
                </Button>
                <Button href="/#contact" variant="outline">
                  Start your project
                </Button>
              </div>
            </div>
            <ul className="flex flex-col items-start gap-2 lg:items-end">
              {hero.pills.map((pill) => (
                <li key={pill}>
                  <span className="inline-flex h-9 items-center rounded-pill border border-white/30 bg-black/25 px-4 text-[12px] font-medium text-white backdrop-blur-md md:text-[13px]">
                    {pill}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
