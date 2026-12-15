export const money = (n) => "₹" + Number(n).toLocaleString("en-IN");

export function price(s) {
  switch (s.pricingType) {
    case "fixed":
      return money(s.fixedPrice);
    case "from":
      return "From " + money(s.startingPrice);
    case "range":
      return `${money(s.startingPrice)} – ${money(s.maxPrice)}`;
    default:
      return "On quote";
  }
}

/** Short label for dense UI (tiles, horizontal rail) where the full string is too long. */
export function priceShort(s) {
  switch (s.pricingType) {
    case "fixed":
      return money(s.fixedPrice);
    case "from":
      return money(s.startingPrice) + "+";
    case "range":
      return money(s.startingPrice) + "+";
    default:
      return "Quote";
  }
}

export const sortKey = (s) => s.fixedPrice ?? s.startingPrice ?? Infinity;

export const offerLine = (o) =>
  o.discountType === "percent" ? `${o.discountValue}% off` : `${money(o.discountValue)} off`;

export const prettyDate = (iso) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/* ---- WhatsApp deep links ------------------------------------------------ */

export const waLink = (cfg, msg) =>
  `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(msg)}`;

export const GENERAL_MSG =
  "Hello N2M Automotive, I would like to know more about your automotive services.";

export const serviceMsg = (s) =>
  `Hello N2M Automotive, I would like to enquire about ${s.name}. Please share the available packages, pricing and appointment availability.`;

export const offerMsg = (o) =>
  `Hello N2M Automotive, I am interested in your ${o.name} offer. Please share the details, applicable terms and booking process.`;

export function enquiryMsg(d) {
  const lines = [
    "Hello N2M Automotive, I would like to enquire.",
    `Name: ${d.name}`,
    `Contact: ${d.phone}`,
    `Car: ${d.car}${d.year ? ` (${d.year})` : ""}`,
    `Service: ${d.service}`,
  ];
  if (d.date) lines.push(`Preferred date: ${d.date}`);
  if (d.msg) lines.push(`Message: ${d.msg}`);
  return lines.join("\n");
}
