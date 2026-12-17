import { useState } from "react";

import { webpVariant } from "@/lib/image";
import { cn } from "@/lib/utils";

export function ProductImage({
  src,
  alt,
  width,
  height,
  priority = false,
  className,
  imgClassName,
  sizes = "(max-width: 640px) 92vw, (max-width: 1060px) 46vw, 30vw",
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  sizes?: string;
}) {
  const [state, setState] = useState<"loading" | "loaded" | "error">("loading");
  const webp = webpVariant(src);

  return (
    <div className={cn("relative overflow-hidden bg-cream-2", className)}>
      {state !== "error" ? (
        <picture className="block h-full w-full">
          {webp ? <source srcSet={webp} type="image/webp" sizes={sizes} /> : null}
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes={sizes}
            loading={priority ? "eager" : "lazy"}
            decoding={priority ? "sync" : "async"}
            fetchPriority={priority ? "high" : "auto"}
            onLoad={() => setState("loaded")}
            onError={() => setState("error")}
            className={cn(
              "h-full w-full object-cover transition-[opacity,transform] duration-200",
              state === "loaded" ? "opacity-100" : "opacity-0",
              state === "loaded" ? imgClassName : "scale-100",
            )}
          />
        </picture>
      ) : null}

      {state !== "loaded" ? (
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 grid place-items-center",
            state === "error"
              ? "bg-[radial-gradient(120%_120%_at_30%_20%,#f3ebdf_0%,#e8dcc9_60%,#ddceb8_100%)]"
              : "bg-cream-2",
          )}
        >
          {state === "error" ? (
            <span className="flex flex-col items-center gap-1.5 px-3 text-center text-espresso/35">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                className="size-7"
              >
                <path d="M4 17.5 9 12l4 4 3-2.5 4 4" />
                <rect x="2.5" y="4.5" width="19" height="15" rx="3" />
                <circle cx="8.5" cy="9" r="1.4" />
              </svg>
              <span className="text-[9.5px] font-semibold tracking-[0.14em] uppercase">
                Photo coming soon
              </span>
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
