/** The live address to put in shared messages, so friends who see them can find MyPlans. */
export const siteUrl = () => {
  const set = process.env.NEXT_PUBLIC_SITE_URL;
  return set && !set.includes("localhost") ? set.replace(/\/$/, "") : location.origin;
};
/** Opens WhatsApp with the message ready to send; the person picks who it goes to. */
export const whatsapp = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
