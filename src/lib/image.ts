export function webpVariant(src: string): string | undefined {
  return src.endsWith(".jpg") ? `${src.slice(0, -4)}.webp` : undefined;
}
