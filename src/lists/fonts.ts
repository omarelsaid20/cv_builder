import type { Both } from '../cv/types.ts';
import type { Font } from './index.ts';

/* The npm package of a font is @fontsource/ and its family in lower case with hyphens. */
export const fonts: Both<Font[]> = [
  [
    { key: 'plex', family: 'IBM Plex Sans Arabic', name: 'بلكس', scale: 1 },
    { key: 'cairo', family: 'Cairo', name: 'القاهرة', scale: 0.96 },
    { key: 'tajawal', family: 'Tajawal', name: 'تجوال', scale: 1.08 },
    { key: 'almarai', family: 'Almarai', name: 'المراعي', scale: 0.98 },
    { key: 'kufi', family: 'Noto Kufi Arabic', name: 'كوفي', scale: 0.88 },
    { key: 'readex', family: 'Readex Pro', name: 'ريدكس', scale: 0.94 },
    { key: 'alexandria', family: 'Alexandria', name: 'الإسكندرية', scale: 0.9 },
    { key: 'vazir', family: 'Vazirmatn', name: 'وزير', scale: 0.98 },
    { key: 'messiri', family: 'El Messiri', name: 'المسيري', scale: 1.04 },
    { key: 'naskh', family: 'Noto Naskh Arabic', name: 'نسخ', scale: 1.02 },
    { key: 'amiri', family: 'Amiri', name: 'أميري', scale: 1.12 },
    { key: 'markazi', family: 'Markazi Text', name: 'مركزي', scale: 1.26 }
  ],
  [
    { key: 'plexe', family: 'IBM Plex Sans', name: 'IBM Plex Sans', scale: 1 },
    { key: 'source', family: 'Source Sans 3', name: 'Source Sans', scale: 1.07 },
    { key: 'lato', family: 'Lato', name: 'Lato', scale: 1.02 },
    { key: 'opens', family: 'Open Sans', name: 'Open Sans', scale: 0.96 },
    { key: 'roboto', family: 'Roboto', name: 'Roboto', scale: 1 },
    { key: 'mont', family: 'Montserrat', name: 'Montserrat', scale: 0.93 },
    { key: 'carlito', family: 'Carlito', name: 'Carlito', scale: 1.1, like: 'Calibri' },
    { key: 'arimo', family: 'Arimo', name: 'Arimo', scale: 0.98, like: 'Arial' },
    { key: 'tinos', family: 'Tinos', name: 'Tinos', scale: 1.08, like: 'Times New Roman' },
    { key: 'lora', family: 'Lora', name: 'Lora', scale: 1 },
    { key: 'garamond', family: 'EB Garamond', name: 'EB Garamond', scale: 1.14 },
    { key: 'merri', family: 'Merriweather', name: 'Merriweather', scale: 0.92 }
  ]
];
