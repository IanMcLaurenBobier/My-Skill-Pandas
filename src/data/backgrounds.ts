export type BackgroundCategory = 'dynamic' | 'color' | 'design';

export interface BackgroundOption {
  id: string;
  label: string;
  category: BackgroundCategory;
  swatchColor: string;
  fogColor: string;
  isDark?: boolean;
  imageUrl?: string;
  patternKind?: 'blueprint' | 'polka';
  previewGradient?: string;
}

export const DEFAULT_BACKGROUND_ID = 'ambient';

export const BACKGROUND_OPTIONS: BackgroundOption[] = [
  {
    id: 'ambient',
    label: 'Pastel Gradient',
    category: 'dynamic',
    swatchColor: '#f2e9f7',
    fogColor: '#f2e9f7',
    previewGradient: 'linear-gradient(135deg, #f2e9f7 0%, #dce5f4 55%, #f6e8ee 100%)',
  },
  // Solid Studio Colors
  {
    id: 'color-lavender',
    label: 'Pastel Lavender',
    category: 'color',
    swatchColor: '#f2e9f7',
    fogColor: '#f2e9f7',
  },
  {
    id: 'color-cream',
    label: 'Warm Cream',
    category: 'color',
    swatchColor: '#f7f0e4',
    fogColor: '#f7f0e4',
  },
  {
    id: 'color-mint',
    label: 'Matcha Mint',
    category: 'color',
    swatchColor: '#e4f3ea',
    fogColor: '#e4f3ea',
  },
  {
    id: 'color-sky',
    label: 'Powder Sky',
    category: 'color',
    swatchColor: '#e4effa',
    fogColor: '#e4effa',
  },
  {
    id: 'color-midnight',
    label: 'Midnight Slate',
    category: 'color',
    swatchColor: '#222036',
    fogColor: '#222036',
    isDark: true,
  },
  // Artistic & Pattern Designs
  {
    id: 'design-bamboo',
    label: 'Bamboo Sanctuary',
    category: 'design',
    swatchColor: '#dcebd9',
    fogColor: '#e6eee5',
    imageUrl: '/src/assets/images/bg_bamboo_sanctuary_1795974502533.jpg',
  },
  {
    id: 'design-blueprint',
    label: 'Studio Blueprint',
    category: 'design',
    swatchColor: '#e8ecf8',
    fogColor: '#e8ecf8',
    patternKind: 'blueprint',
    previewGradient: 'linear-gradient(135deg, #eef2ff 0%, #dce4f7 100%)',
  },
  {
    id: 'design-polka',
    label: 'Pastel Confetti',
    category: 'design',
    swatchColor: '#faf2f7',
    fogColor: '#faf2f7',
    patternKind: 'polka',
    previewGradient: 'linear-gradient(135deg, #fdf2f8 0%, #f3e8ff 100%)',
  },
];

export const BACKGROUND_MAP: Record<string, BackgroundOption> =
  BACKGROUND_OPTIONS.reduce(
    (acc, opt) => {
      acc[opt.id] = opt;
      return acc;
    },
    {} as Record<string, BackgroundOption>
  );
