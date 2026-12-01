import { services } from "@/data/home";
import { Reveal } from "@/components/ui/Reveal";

export function Services() {
  return (
    <section
      id="services"
      className="relative flex min-h-[420px] items-center justify-center bg-black bg-cover bg-center py-20 text-white md:min-h-[1200px] md:py-28"
      style={{ backgroundImage: `url(${services.dots})` }}
    >
      <Reveal>
        <div className="wrap text-center">
          <p className="text-[13px] font-medium tracking-wide text-white/60 md:hidden">{services.mobileEyebrow}</p>
          <h2 className="mt-3 text-[40px] font-bold leading-[1.05] md:hidden">{services.mobileTitle}</h2>
          <h2 className="hidden text-[64px] font-bold leading-[70.4px] md:block">{services.title}</h2>
          <p className="mx-auto mt-5 hidden max-w-[520px] text-[16px] font-medium leading-6 text-white/55 md:block">
            {services.body}
          </p>
        </div>
      </Reveal>
    </section>
  );
}
