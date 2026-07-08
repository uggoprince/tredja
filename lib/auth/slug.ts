export class InvalidSlugError extends Error {}

export function slugify(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!slug) {
    throw new InvalidSlugError('Organization name must contain at least one letter or number.');
  }

  return slug;
}
