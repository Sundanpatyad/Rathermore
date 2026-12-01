import Image from "next/image";
import { people } from "@/data/about";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

export function Team() {
  return (
    <section className="bg-cream pb-16 md:pb-24">
      <Reveal>
        <div className="wrap text-center">
          <h2 className="text-[36px] font-bold leading-[1.1] md:text-[56px] md:leading-[64px]">{people.title}</h2>
          <p className="mx-auto mt-4 max-w-[460px] text-[15px] font-medium leading-6 text-muted">{people.body}</p>
        </div>
      </Reveal>
      <div className="wrap mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article className="flex min-h-[420px] flex-col justify-between rounded-[20px] bg-[#E7E1D6] p-6">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-ash">{people.join.eyebrow}</p>
            <h3 className="mt-4 text-[28px] font-semibold leading-[1.2]">{people.join.title}</h3>
            <p className="mt-4 text-[14px] font-medium leading-6 text-ash">{people.join.text}</p>
          </div>
          <div>
            <Button href="/#contact" variant="cta">
              {people.join.cta}
            </Button>
          </div>
        </article>
        {people.members.map((member) => (
          <article key={member.name}>
            <div className="relative h-[340px] overflow-hidden rounded-[20px]">
              <Image src={member.image} alt="" fill className="object-cover object-top" sizes="300px" />
            </div>
            <h3 className="mt-4 text-[18px] font-semibold leading-6">{member.name}</h3>
            <p className="text-[14px] font-medium text-muted">{member.role}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
