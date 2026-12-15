export type MenfessCategory = 'Confess' | 'Menfess' | 'Mention' | 'Curhat' | 'Random';

export const MENFESS_CATEGORIES: MenfessCategory[] = [
  'Confess',
  'Menfess',
  'Mention',
  'Curhat',
  'Random',
];

export interface MenfessItem {
  id: string;
  to: string;
  category: MenfessCategory;
  message: string;
  song?: string;
  likes: number;
  createdAt: string;
}
