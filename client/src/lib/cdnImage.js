// Asks Cloudinary for a right-sized, modern-format copy. Other URLs are unchanged.
export function cdnImage(url, width) {
  const marker = "/image/upload/";
  if (typeof url !== "string" || !url.startsWith("https://res.cloudinary.com/") || !url.includes(marker)) return url;
  return url.replace(marker, `${marker}f_auto,q_auto,c_limit,w_${width}/`);
}
