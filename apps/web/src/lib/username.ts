export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toLowerCase();
}

export function generateUsername(base: string): string {
  const slug = (slugify(base) || "user").slice(0, 12);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${slug}_${suffix}`;
}
