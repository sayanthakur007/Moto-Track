export const LANDING_SECTIONS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About Us" },
  { id: "subscription", label: "Subscription" },
  { id: "contact", label: "Contact Us" },
] as const;

export type LandingSectionId = (typeof LANDING_SECTIONS)[number]["id"];

export const LANDING_SECTION_IDS: readonly LandingSectionId[] = LANDING_SECTIONS.map((section) => section.id);
