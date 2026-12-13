import type { Accent } from '../types';

const ACCENTS: Accent[] = ['teal', 'amber', 'navy'];

export function getListAccent(id: string): Accent {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
  }
  return ACCENTS[hash % ACCENTS.length];
}

export const ACCENT_CLASSES: Record<Accent, { solid: string; soft: string; text: string; hoverBorder: string; groupHoverText: string }> = {
  teal: { solid: 'bg-teal', soft: 'bg-teal-light', text: 'text-teal-strong', hoverBorder: 'hover:border-teal', groupHoverText: 'group-hover:text-teal-strong' },
  amber: { solid: 'bg-amber', soft: 'bg-amber-light', text: 'text-amber-strong', hoverBorder: 'hover:border-amber', groupHoverText: 'group-hover:text-amber-strong' },
  navy: { solid: 'bg-navy-600', soft: 'bg-navy-soft', text: 'text-navy', hoverBorder: 'hover:border-navy-600', groupHoverText: 'group-hover:text-navy' },
};

export function getAccentClasses(id: string) {
  return ACCENT_CLASSES[getListAccent(id)];
}
