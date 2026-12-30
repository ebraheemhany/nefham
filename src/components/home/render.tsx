import Image from "next/image";

const sizesOf = { ribbon: [2200, 960], cloud: [1200, 600], balloon: [760, 760] } as const;

export type RenderName =
  | "arabic" | "math" | "science" | "english" | "social" | "islamic"
  | "physics" | "chemistry" | "biology" | "digital"
  | "ribbon" | "cloud" | "laptop" | "bubbles" | "cv" | "headset"
  | "medal" | "books" | "cap" | "pencil" | "balloon";

/** One of the 3D renders in public/3d. They are decorative, so alt stays empty. */
export function Render({ name, sizes, className, eager }: { name: RenderName; sizes: string; className?: string; eager?: boolean }) {
  const [width, height] = name in sizesOf ? sizesOf[name as keyof typeof sizesOf] : [640, 640];
  return (
    <Image
      src={`/3d/${name}.webp`}
      alt=""
      width={width}
      height={height}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      draggable={false}
      className={className}
    />
  );
}
