/**
 * Headline reveal for the top of a page — lines swing up out of a mask.
 *
 * Same effect as `SplitHeading`, without the two things that made it late
 * above the fold: the GSAP chunk and `document.fonts.ready`. SplitText has
 * to measure glyphs because it discovers line breaks at runtime; here the
 * lines are passed in, so the masks are just markup and the animation can
 * start at first paint.
 *
 * Keep `SplitHeading` for scroll-triggered headings further down, where the
 * lines genuinely are not known until the text has laid out.
 */
export default function CurtainHeading({
  as: Tag = "h2",
  lines,
  delay = 0,
  stagger = 0.12,
  className = "",
  ...rest
}) {
  const rows = Array.isArray(lines) ? lines : [lines];

  return (
    <Tag className={className} {...rest}>
      {rows.map((line, i) => (
        <span key={i} className="enter-mask">
          <span
            className="enter-line"
            style={{
              "--enter-delay": `${Math.round((delay + i * stagger) * 1000) / 1000}s`,
            }}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}
