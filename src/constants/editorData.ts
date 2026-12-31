export type FontCategory = 'Hiện đại' | 'Trang trọng' | 'Mạnh mẽ' | 'Nghệ thuật' | 'Bo tròn';

export interface FontOption {
  label: string;
  value: string;
  category: FontCategory;
  singleWeight?: boolean;
  defaultWeight?: string;
}

export const FONT_CATEGORIES: ('Tất cả' | FontCategory)[] = [
  'Tất cả',
  'Hiện đại',
  'Trang trọng',
  'Mạnh mẽ',
  'Nghệ thuật',
  'Bo tròn',
];

export const FONT_FAMILIES: FontOption[] = [
  // Hiện đại (12 fonts)
  { label: 'Be Vietnam Pro', value: 'Be Vietnam Pro', category: 'Hiện đại', defaultWeight: '800' },
  { label: 'Montserrat', value: 'Montserrat', category: 'Hiện đại', defaultWeight: '800' },
  { label: 'Inter', value: 'Inter', category: 'Hiện đại', defaultWeight: '700' },
  { label: 'Plus Jakarta Sans', value: 'Plus Jakarta Sans', category: 'Hiện đại', defaultWeight: '700' },
  { label: 'Lexend', value: 'Lexend', category: 'Hiện đại', defaultWeight: '700' },
  { label: 'Nunito', value: 'Nunito', category: 'Hiện đại', defaultWeight: '800' },
  { label: 'Quicksand', value: 'Quicksand', category: 'Hiện đại', defaultWeight: '700' },
  { label: 'Mulish', value: 'Mulish', category: 'Hiện đại', defaultWeight: '800' },
  { label: 'Space Grotesk', value: 'Space Grotesk', category: 'Hiện đại', defaultWeight: '700' },
  { label: 'Roboto', value: 'Roboto', category: 'Hiện đại', defaultWeight: '700' },
  { label: 'Open Sans', value: 'Open Sans', category: 'Hiện đại', defaultWeight: '700' },
  { label: 'Josefin Sans', value: 'Josefin Sans', category: 'Hiện đại', defaultWeight: '700' },

  // Trang trọng / Cổ điển (8 fonts)
  { label: 'Playfair Display', value: 'Playfair Display', category: 'Trang trọng', defaultWeight: '700' },
  { label: 'Merriweather', value: 'Merriweather', category: 'Trang trọng', defaultWeight: '700' },
  { label: 'Lora', value: 'Lora', category: 'Trang trọng', defaultWeight: '700' },
  { label: 'EB Garamond', value: 'EB Garamond', category: 'Trang trọng', defaultWeight: '700' },
  { label: 'Cormorant Garamond', value: 'Cormorant Garamond', category: 'Trang trọng', defaultWeight: '700' },
  { label: 'Noto Serif', value: 'Noto Serif', category: 'Trang trọng', defaultWeight: '700' },
  { label: 'Source Serif 4', value: 'Source Serif 4', category: 'Trang trọng', defaultWeight: '700' },
  { label: 'Spectral', value: 'Spectral', category: 'Trang trọng', defaultWeight: '700' },

  // Mạnh mẽ / Tiêu đề (8 fonts)
  { label: 'Oswald', value: 'Oswald', category: 'Mạnh mẽ', defaultWeight: '700' },
  { label: 'Barlow Condensed', value: 'Barlow Condensed', category: 'Mạnh mẽ', defaultWeight: '700' },
  { label: 'Big Shoulders Display', value: 'Big Shoulders Display', category: 'Mạnh mẽ', defaultWeight: '800' },
  { label: 'Saira Condensed', value: 'Saira Condensed', category: 'Mạnh mẽ', defaultWeight: '700' },
  { label: 'Chakra Petch', value: 'Chakra Petch', category: 'Mạnh mẽ', defaultWeight: '700' },
  { label: 'Anton', value: 'Anton', category: 'Mạnh mẽ', singleWeight: true, defaultWeight: '400' },
  { label: 'Archivo Black', value: 'Archivo Black', category: 'Mạnh mẽ', singleWeight: true, defaultWeight: '400' },
  { label: 'Bungee', value: 'Bungee', category: 'Mạnh mẽ', singleWeight: true, defaultWeight: '400' },

  // Nghệ thuật / Viết tay (8 fonts)
  { label: 'Dancing Script', value: 'Dancing Script', category: 'Nghệ thuật', defaultWeight: '700' },
  { label: 'Charm', value: 'Charm', category: 'Nghệ thuật', defaultWeight: '700' },
  { label: 'Caveat', value: 'Caveat', category: 'Nghệ thuật', defaultWeight: '700' },
  { label: 'Pacifico', value: 'Pacifico', category: 'Nghệ thuật', singleWeight: true, defaultWeight: '400' },
  { label: 'Lobster', value: 'Lobster', category: 'Nghệ thuật', singleWeight: true, defaultWeight: '400' },
  { label: 'Great Vibes', value: 'Great Vibes', category: 'Nghệ thuật', singleWeight: true, defaultWeight: '400' },
  { label: 'Pattaya', value: 'Pattaya', category: 'Nghệ thuật', singleWeight: true, defaultWeight: '400' },
  { label: 'Patrick Hand', value: 'Patrick Hand', category: 'Nghệ thuật', singleWeight: true, defaultWeight: '400' },

  // Thân thiện / Bo tròn (4 fonts)
  { label: 'Baloo 2', value: 'Baloo 2', category: 'Bo tròn', defaultWeight: '700' },
  { label: 'Comfortaa', value: 'Comfortaa', category: 'Bo tròn', defaultWeight: '700' },
  { label: 'Mali', value: 'Mali', category: 'Bo tròn', defaultWeight: '700' },
  { label: 'Itim', value: 'Itim', category: 'Bo tròn', singleWeight: true, defaultWeight: '400' },
];

export interface CanvasPreset {
  id: string;
  name: string;
  width: number;
  height: number;
  desc: string;
}

export const CANVAS_PRESETS: CanvasPreset[] = [
  { id: 'square-logo', name: 'Logo / Avatar FB', width: 1080, height: 1080, desc: '1080 × 1080 px' },
  { id: 'fb-cover', name: 'Ảnh bìa Facebook', width: 1640, height: 624, desc: '1640 × 624 px' },
  { id: 'fb-post', name: 'Bài đăng / Banner', width: 1200, height: 900, desc: '1200 × 900 px' },
  { id: 'story', name: 'Story / Poster dọc', width: 1080, height: 1920, desc: '1080 × 1920 px' },
];

export const BRAND_SWATCHES = [
  '#0F5C6E', // Xanh Ngọc Lam Đậm (Mặc định)
  '#E89B25', // Vàng Nắng Ấm (Mặc định)
  '#3B4D56', // Xám Đá (Mặc định)
  '#FFFFFF', // Trắng
  '#111827', // Đen than
  '#157A4C', // Xanh lá cộng đồng
  '#B91C1C', // Đỏ cờ trang trọng
  '#D97706', // Cam hổ phách
  '#1D4ED8', // Xanh dương tin cậy
  '#0D9488', // Xanh ngọc sáng
  '#7C3AED', // Tím sáng tạo
  '#EC4899', // Hồng nổi bật
  '#F3F4F6', // Xám nhạt
  '#FEF3C7', // Kem vàng nhạt
];

// Clean vector paths extracted from the Khu phố 35 logo (256x256 coordinate space)
export const DOVE_PATH =
  'M 142 86 C 151 86 157 92 158 99 L 170 101 L 158 106 C 157 116 149 126 142 136 C 132 150 116 160 96 162 L 64 176 L 72 162 L 56 164 L 74 148 C 84 140 90 132 94 124 C 76 116 62 96 58 76 C 78 78 96 88 108 104 C 108 88 113 72 121 63 C 127 75 128 88 128 98 C 132 90 136 86 142 86 Z';

export const RICE_STALK_PATH =
  'M 164 102 C 180 103 195 113 202 132 C 200 134 197 134 196 131 C 190 115 178 107 164 106 Z ' +
  'M 176 102 C 179 95 188 94 190 101 C 187 106 180 106 176 102 Z ' +
  'M 189 109 C 195 104 203 107 202 114 C 198 118 191 115 189 109 Z ' +
  'M 197 120 C 204 117 211 122 208 129 C 203 131 198 127 197 120 Z ' +
  'M 182 114 C 176 119 178 127 185 126 C 188 123 187 116 182 114 Z ' +
  'M 191 126 C 186 132 189 140 196 138 C 199 134 197 128 191 126 Z';
