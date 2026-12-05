// The only messages that can be chosen (spec Appendix D). Neutral on purpose, no free text.
export const TEMPLATES = ['callme', 'comeby', 'talk'];
export const templateKey = (id) => `contact.message.${id}`;

// A contact she types in. Returns null unless there is a name and a plausible phone number.
export function makeContact(name, phone, id) {
  const cleanName = String(name).trim().slice(0, 40);
  const cleanPhone = String(phone).replace(/[\s()-]/g, '');
  if (!cleanName || !/^\+?\d{7,15}$/.test(cleanPhone)) return null;
  return { id, name: cleanName, phone: cleanPhone, added: true };
}
