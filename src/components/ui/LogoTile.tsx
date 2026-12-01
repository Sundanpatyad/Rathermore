import Image from "next/image";

/** Black logo tile. Radius 16 from the brief. Glass blur is not visible on the homepage tiles — solid black used. */
export function LogoTile({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="grid aspect-square place-items-center rounded-tile bg-black transition-transform duration-300 hover:-translate-y-1">
      <Image src={src} alt={alt} width={72} height={72} className="h-12 w-12 object-contain md:h-16 md:w-16" />
    </div>
  );
}
