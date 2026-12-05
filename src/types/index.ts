export interface Character {
  id: 'girl-left' | 'cat-left' | 'cat-right';
  title: string;
  defaultName: string;
  defaultRole: string;
  defaultDescription: string;
  avatarUrl: string;
  realPhotoUrl?: string;
  realPhotoSecondary?: string;
  realLifeDetails?: string;
  hotspot: {
    x: number; // percentage
    y: number; // percentage
    width: number; // percentage
    height: number; // percentage
    centerX: number;
    centerY: number;
  };
  accentColor: string;
  soundType: 'girl-left' | 'cat-left' | 'cat-right';
  quote: string;
  personalityPills: string[];
}

export interface StickyNote {
  id: string;
  text: string;
  author: string;
  color: string;
  rotation: number;
  x?: number;
  y?: number;
}

export interface MemoryPolaroid {
  id: string;
  imageUrl: string;
  caption: string;
  date: string;
  rotation: number;
  isCustom?: boolean;
}

export interface PlacedSticker {
  id: string;
  emoji?: string;
  svgType?: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export type WardrobeCategory =
  | 'all'
  | 'hair'
  | 'tops'
  | 'bottoms'
  | 'dresses'
  | 'shoes'
  | 'outerwear'
  | 'eyewear'
  | 'headwear'
  | 'jewelry'
  | 'props'
  | 'feline';

export interface WardrobeTransform {
  x: number; // percentage of canvas width (center)
  y: number; // percentage of canvas height (center)
  width: number; // percentage of canvas width
  rotation: number; // degrees
}

export interface WardrobeItem {
  id: string;
  name: string;
  category: WardrobeCategory;
  imageUrl: string;
  characterImageUrls?: Record<string, string>;
  thumbnailUrl?: string;
  description: string;
  zIndex: number;
  forCharacters: string[]; // e.g. ['girl-left', 'girl-right'] or ['cat-left', 'cat-right']
  defaultTransforms: Record<string, WardrobeTransform>;
  isSnapLayer?: boolean;
}

export interface EquippedItem {
  itemId: string;
  x: number; // percentage
  y: number; // percentage
  width: number; // percentage
  rotation: number; // degrees
}

export interface OutfitPreset {
  id: string;
  name: string;
  characterId: string;
  description: string;
  itemIds: string[];
}

export interface SavedOutfit {
  id: string;
  name: string;
  characterId: string;
  timestamp: number;
  equippedItems: EquippedItem[];
}
