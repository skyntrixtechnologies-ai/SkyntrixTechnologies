// Overlays approved admin settings on the built-in site config. Turning approval
// off restores the built-in values; a missing response changes nothing.
const originals = new WeakMap();

export function applySettings(site, settings) {
  if (!settings || typeof settings.published !== "boolean") return site;
  if (!originals.has(site)) {
    originals.set(site, { ...site, address: { ...site.address }, social: { ...site.social } });
  }
  const base = originals.get(site);
  Object.assign(site, base, { address: { ...base.address }, social: { ...base.social } });
  if (!settings.published) return site;

  const { address, ...company } = settings.company || {};
  for (const [key, value] of Object.entries(company)) if (value) site[key] = value;
  if (address) site.address.full = address;
  for (const [key, value] of Object.entries(settings.social || {})) if (value) site.social[key] = value;
  return site;
}
