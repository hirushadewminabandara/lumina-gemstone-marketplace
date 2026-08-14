// Ported 1:1 from the original Kotlin model (model/FilterState.kt)

export interface ColorSwatchItem {
  name: string;
  hexColor: string;
  colorGradeCode: string;
}

export interface FilterState {
  selectedGemTypes: Set<string>; // Empty means "All"
  maxPrice: number; // Up to $500,000+
  minCarat: number; // 0 to 50 ct
  maxCarat: number;
  selectedClarityGrades: Set<string>; // FL, IF, VVS1, VVS2, VS1, VS2, SI1, SI2
  selectedColors: Set<string>; // Color codes e.g. "D", "Blue", "Green", "Red", etc.
  isExpanded: boolean; // Whether filter bar details are expanded
}

export const DEFAULT_FILTER_STATE: FilterState = {
  selectedGemTypes: new Set(),
  maxPrice: 500000,
  minCarat: 0,
  maxCarat: 50,
  selectedClarityGrades: new Set(),
  selectedColors: new Set(),
  isExpanded: false,
};

export const ALL_GEM_TYPES: string[] = [
  'Diamond',
  'Sapphire',
  'Emerald',
  'Ruby',
  'Seller Listing',
  'Tanzanite',
  'Opal',
  'Alexandrite',
  'Aquamarine',
  'Tourmaline',
  'Garnet',
  'Spinel',
  'Jade',
  'Topaz',
  'Peridot',
  'Beryl',
  'Benitoite',
  'Chrysoberyl',
  'Grandidierite',
  'Taaffeite',
  'Kunzite',
  'Sphene',
  'Zircon',
  'Amethyst',
  'Serendibite',
  'Fluorite',
  'Pearl',
  'Rhodochrosite',
];

export const ALL_CLARITY_GRADES: string[] = [
  'FL',
  'IF',
  'VVS1',
  'VVS2',
  'VS1',
  'VS2',
  'SI1',
  'SI2',
];

export const COLOR_SWATCHES: ColorSwatchItem[] = [
  { name: 'D-White', hexColor: '#F0F4F8', colorGradeCode: 'D' },
  { name: 'E/F White', hexColor: '#E1E8ED', colorGradeCode: 'E/F' },
  { name: 'Royal Blue', hexColor: '#003178', colorGradeCode: 'Blue' },
  { name: 'Emerald Green', hexColor: '#00875A', colorGradeCode: 'Green' },
  { name: 'Pigeon Red', hexColor: '#D32F2F', colorGradeCode: 'Red' },
  { name: 'Canary Yellow', hexColor: '#FFD700', colorGradeCode: 'Yellow' },
  { name: 'Fancy Pink', hexColor: '#FF80AB', colorGradeCode: 'Pink' },
  { name: 'Imperial Violet', hexColor: '#7B1FA2', colorGradeCode: 'Violet' },
  { name: 'Champagne', hexColor: '#D7CCC8', colorGradeCode: 'Champagne' },
  { name: 'Onyx Black', hexColor: '#212121', colorGradeCode: 'Black' },
];
