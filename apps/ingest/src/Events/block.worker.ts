export default function block(ms: number): number {
  const start = Date.now();
  while (Date.now() - start < ms) {}
  return ms;
}