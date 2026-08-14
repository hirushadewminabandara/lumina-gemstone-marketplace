// Ported 1:1 from the original Kotlin model (model/Gemstone.kt)

export interface Gemstone {
  id: string;
  name: string;
  type: string; // Diamond, Sapphire, Emerald, Ruby, Tanzanite, Opal, Alexandrite, Aquamarine...
  price: number;
  carat: number;
  clarity: string; // FL, IF, VVS1, VVS2, VS1, VS2, SI1, SI2
  colorGrade: string; // D, E, F, Royal Blue, Vivid Green, Pigeon Blood...
  colorSwatchHex: string; // Color value hex e.g. '#003178'
  cutGrade: string; // Ideal, Excellent, Very Good
  origin: string;
  certificateNumber: string; // e.g. 'GIA 2489102'
  certType: string; // GIA, AGS, SSEF, GRS
  isCertified: boolean;
  imageUrl: string | null;
  localImage: number | null; // Replaces @DrawableRes drawableResId
  description: string;
  dimensions: string;
  fluorescence: string;
  polish: string;
  symmetry: string;
  sellerName: string;
  sellerRating: number;
  viewsCount: number;
}
