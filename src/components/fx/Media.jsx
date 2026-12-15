import Image from "next/image";
import ServiceArt from "./ServiceArt";

/**
 * Shows a real photograph once one is supplied in the content JSON, and falls
 * back to generated brand artwork until then. Same box either way, so dropping
 * photos in later never changes the layout.
 */
export default function Media({
  src,
  art = "mechanical",
  alt = "",
  className = "",
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  dense = false,
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${className}`}
      />
    );
  }
  return (
    <ServiceArt
      variant={art}
      label={alt}
      dense={dense}
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
    />
  );
}
