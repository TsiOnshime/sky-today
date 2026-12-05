// Demo addresses are made up near real Ethiopian places; search for the place only.
export const mapQuery = (address) => `${address.replace(/^SYNTHETIC address (near )?/, '')}, Ethiopia`;

export const mapUrl = (address) =>
  `https://www.openstreetmap.org/search?query=${encodeURIComponent(mapQuery(address))}`;
