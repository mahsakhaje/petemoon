/** Persian and Arabic digits, as typed on an Iranian keyboard, become 0-9. */
export const toEnglishDigits = (value: string) =>
  value.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
