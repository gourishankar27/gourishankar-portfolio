import type { ImgHTMLAttributes } from "react";
export default function Image({
  src,
  fill,
  preload,
  unoptimized,
  style,
  alt = "",
  ...attrs
}: Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src?: string | { src: string; width: number; height: number };
  fill?: boolean;
  preload?: boolean;
  unoptimized?: boolean;
}) {
  void preload;
  void unoptimized;
  const image = typeof src === "object" ? src : undefined;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Authenticated local React preview outside the Next optimizer.
    <img
      src={typeof src === "string" ? src : image?.src}
      width={fill ? undefined : image?.width}
      height={fill ? undefined : image?.height}
      {...attrs}
      alt={alt}
      style={{
        ...(fill
          ? ({
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
            } as const)
          : {}),
        ...style,
      }}
    />
  );
}
