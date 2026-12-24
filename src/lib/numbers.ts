/** Reads what people type into number fields: "1,250", "12.5" and "12,5" all work. NaN when it is not a number. */
export function parseNumber(text: string): number {
  const typed = text.trim();
  if (!typed) return NaN;
  const hasThousands = /^\d{1,3}(,\d{2,3})*,\d{3}(\.\d*)?$/.test(typed);
  return Number(hasThousands ? typed.replace(/,/g, "") : typed.replace(",", "."));
}

/** Rounds to two decimals without trailing zeros, ready to put into a text field. */
export function toFieldText(value: number): string {
  return String(Math.round(value * 100) / 100);
}
