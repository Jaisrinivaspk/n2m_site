"use client";

import Link from "next/link";

/**
 * Written out in full rather than built as `btn-${kind}`. Tailwind scans source
 * files for literal class strings, so an interpolated name is never generated
 * and the button silently loses its background.
 */
const KINDS = {
  red: "btn btn-red",
  wa: "btn btn-wa",
  ghost: "btn btn-ghost",
};

/**
 * One button, three skins. Renders a Link for internal routes, an anchor for
 * external ones, and a real button when given onClick/type.
 *
 * Children render directly into the button so its inline-flex gap separates
 * the label from any trailing icon.
 */
export default function Btn({
  href,
  to,
  kind = "red",
  children,
  className = "",
  external,
  ...rest
}) {
  const cls = `${KINDS[kind] ?? KINDS.red} ${className}`;
  const isExternal = external ?? (href ? /^(https?:|tel:|mailto:)/.test(href) : false);

  let node;
  if (to) {
    node = (
      <Link href={to} className={cls} {...rest}>
        {children}
      </Link>
    );
  } else if (href) {
    node = (
      <a
        href={href}
        className={cls}
        {...(isExternal && !/^(tel:|mailto:)/.test(href)
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
        {...rest}
      >
        {children}
      </a>
    );
  } else {
    node = (
      <button className={cls} {...rest}>
        {children}
      </button>
    );
  }

  // Deliberately not magnetic. Pulling a button toward the cursor moved it
  // out from under the pointer and, with two side by side, dragged one over
  // the other.
  return node;
}
