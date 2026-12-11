export function isPlacedSrc(value: string): boolean {
  return /^\/api\/card-media\/[a-f0-9]{32}\.(png|jpe?g|webp)$/.test(value) || /^\/stickers\/[a-z0-9-]{2,40}\.svg$/.test(value);
}
