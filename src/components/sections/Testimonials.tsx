import Image from "next/image";
import { testimonials } from "@/data/home";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";

const panelClass = {
  black: "bg-black text-white",
  orange: "bg-brand text-white",
  white: "border border-ink/10 bg-white text-ink",
} as const;

export function Testimonials() {
  return (
    <section className="bg-cream py-8 md:py-24">
      <div className="wrap flex flex-col gap-8 md:gap-10">
        {testimonials.map((item, index) => (
          <Reveal key={`${item.name}-${index}`}>
            <Card className="grid grid-cols-[118px_1fr] bg-transparent md:grid-cols-2">
              <div className="relative min-h-[150px] md:min-h-[380px]">
                <Image
                  src={item.image}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="(min-width: 768px) 600px, 100vw"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 text-white">
                  <p className="text-[16px] font-semibold leading-6">{item.name}</p>
                  <p className="text-[13px] text-white/75">{item.place}</p>
                </div>
              </div>
              <div className={`flex min-h-[150px] flex-col justify-between p-4 md:min-h-[380px] md:p-10 ${panelClass[item.panel]}`}>
                <div>
                  <p className="hidden text-[16px] font-semibold leading-6 md:block">{item.name}</p>
                  <p className={`hidden text-[13px] md:block ${item.panel === "white" ? "text-muted" : "text-white/70"}`}>
                    {item.place}
                  </p>
                  <p className="text-[12px] font-medium leading-5 md:mt-8 md:text-[16px] md:leading-7">
                    {item.quote}
                  </p>
                </div>
                <div className={`mt-4 hidden h-px w-24 md:mt-8 md:block ${item.panel === "white" ? "bg-ink/20" : "bg-white/50"}`} />
                <p className={`mt-3 text-[11px] font-semibold md:hidden ${item.panel === "white" ? "text-ink" : "text-white"}`}>
                  Read Whole Review
                </p>
              </div>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
