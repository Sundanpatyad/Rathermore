import Image from "next/image";
import Link from "next/link";
import { projects } from "@/data/home";
import { Reveal } from "@/components/ui/Reveal";

export function Projects() {
  return (
    <section id="projects" className="bg-black text-white">
      <div className="wrap py-10 text-center md:py-28">
        <Reveal>
          <p className="text-[14px] font-medium tracking-wide text-white/70">{projects.eyebrow}</p>
          <h2 className="mt-4 text-[48px] font-bold leading-[1.02] md:text-[80px] md:leading-[84px]">
            {projects.title}
          </h2>
        </Reveal>
      </div>
      <div className="flex flex-col">
        {projects.items.map((project) => (
          <article key={project.title} className="relative min-h-[220px] md:min-h-[1080px]">
            <Image
              src={project.image}
              alt=""
              fill
              className="object-cover"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/15 to-black/30" />
            <div className="relative grid gap-6 px-5 py-8 md:grid-cols-[1.4fr_auto_auto_auto] md:items-start md:px-14 md:py-10">
              <h3 className="text-[32px] font-semibold leading-tight md:text-[44px]">{project.title}</h3>
              <div>
                <p className="text-[12px] uppercase tracking-wide text-white/60">Year</p>
                <p className="text-[16px] font-medium">{project.year}</p>
              </div>
              <ul className="text-[14px] leading-6 text-white/85">
                {project.services.map((service) => (
                  <li key={service}>{service}</li>
                ))}
              </ul>
              <Link
                href="/#contact"
                className="text-[12px] font-semibold uppercase tracking-[0.14em] underline-offset-4 hover:underline"
              >
                View project
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
