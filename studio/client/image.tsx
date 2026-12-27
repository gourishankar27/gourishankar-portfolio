import type { ImgHTMLAttributes } from "react";
export default function Image({
  fill,
  preload,
  unoptimized,
  style,
  alt = "",
  ...attrs
}: ImgHTMLAttributes<HTMLImageElement> & {
  fill?: boolean;
  preload?: boolean;
  unoptimized?: boolean;
}) {
  void preload;
  void unoptimized;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Authenticated local React preview outside the Next optimizer.
    <img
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
