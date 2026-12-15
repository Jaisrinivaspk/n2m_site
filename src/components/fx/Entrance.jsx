/**
 * Above-the-fold reveal, in CSS only.
 *
 * `Reveal` is the right tool below the fold: it waits for GSAP, which buys
 * scroll triggers and real easing for content the visitor has not reached
 * yet. Above the fold that wait is the whole problem — the page paints in
 * ~370ms and GSAP lands around 1.2s, so the first screen used to sit blank
 * and then snap in all at once.
 *
 * This ships no JS at all. The keyframes in globals.css run on the frame the
 * element paints, and `delay` stages the sequence through a custom property.
 */
export default function Entrance({
  as: Tag = "div",
  variant = "up",
  delay = 0,
  duration,
  className = "",
  style,
  children,
  ...rest
}) {
  return (
    <Tag
      className={`enter-${variant} ${className}`}
      style={{
        "--enter-delay": `${Math.round(delay * 1000) / 1000}s`,
        ...(duration ? { animationDuration: `${duration}s` } : null),
        ...style,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
