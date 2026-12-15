export default function Section({
  children,
  className = "",
  width = "default",
  id,
  ...rest
}) {
  const widths = {
    default: "max-w-[1500px]",
    narrow: "max-w-4xl",
    prose: "max-w-3xl",
    full: "max-w-none",
  };
  return (
    <section
      id={id}
      className={`relative mx-auto px-5 py-20 sm:px-8 sm:py-28 ${widths[width]} ${className}`}
      {...rest}
    >
      {children}
    </section>
  );
}
