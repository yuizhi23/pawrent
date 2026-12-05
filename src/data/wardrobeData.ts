import { WardrobeItem, OutfitPreset } from '../types';
import { assetUrl } from '../utils/assetUrl';

const RAW_WARDROBE_ITEMS: WardrobeItem[] = [
  // ==========================================
  // HAIRSTYLES (Z: 35)
  // ==========================================
  {
    id: 'hair_yeka_wolfcut',
    name: "Yuki's Shaggy Wolfcut",
    category: 'hair',
    imageUrl: '/assets/dressup/hair/hair_yeka_wolfcut.png',
    thumbnailUrl: '/assets/dressup/hair/hair_yeka_wolfcut_thumb.png',
    description: 'Iconic shaggy layered wolfcut with choppy mullet ends and piecey face-framing curtain bangs.',
    zIndex: 35,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'hair_yeka_beanie',
    name: 'Slouch Beanie & Wolfcut',
    category: 'hair',
    imageUrl: '/assets/dressup/hair/hair_yeka_beanie.png',
    thumbnailUrl: '/assets/dressup/hair/hair_yeka_beanie_thumb.png',
    description: 'Cool oversized ribbed charcoal beanie with messy textured wolfcut layers poking out.',
    zIndex: 35,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },

  // ==========================================
  // TOPS & KNITS: BOYISH Y2K & GIRLY ART (Z: 25)
  // ==========================================
  {
    id: 'top_yeka_baby_tee',
    name: 'Cyber Star Raglan Baby Tee',
    category: 'tops',
    imageUrl: '/assets/dressup/tops/top_yeka_baby_tee.png',
    thumbnailUrl: '/assets/dressup/tops/top_yeka_baby_tee_thumb.png',
    description: 'Y2K tight crop baby tee with cobalt raglan trim and a holographic cyber star emblem.',
    zIndex: 25,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'top_yeka_oversized_jersey',
    name: 'Oversized Skate Jersey #02',
    category: 'tops',
    imageUrl: '/assets/dressup/tops/top_yeka_oversized_jersey.png',
    thumbnailUrl: '/assets/dressup/tops/top_yeka_oversized_jersey_thumb.png',
    description: 'Boyish oversized vintage skate jersey in washed charcoal and cobalt with sleeve stripes.',
    zIndex: 25,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'top_yeka_vintage_tee',
    name: 'Washed Grunge Band Tee',
    category: 'tops',
    imageUrl: '/assets/dressup/tops/top_yeka_vintage_tee.png',
    thumbnailUrl: '/assets/dressup/tops/top_yeka_vintage_tee_thumb.png',
    description: 'Washed charcoal rock tee with faded vintage emblem and relaxed boyish boxy fit.',
    zIndex: 25,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'top_yeka_zip_hoodie',
    name: 'Baggy Street Zip-Up Hoodie',
    category: 'outerwear',
    imageUrl: '/assets/dressup/tops/top_yeka_zip_hoodie.png',
    thumbnailUrl: '/assets/dressup/tops/top_yeka_zip_hoodie_thumb.png',
    description: 'Slouchy heather charcoal zip hoodie with silver hardware and loose skate silhouette.',
    zIndex: 28,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'top_tata_ballet_wrap',
    name: 'Balletcore Ribbed Wrap Top',
    category: 'tops',
    imageUrl: '/assets/dressup/tops/top_tata_ballet_wrap.png',
    thumbnailUrl: '/assets/dressup/tops/top_tata_ballet_wrap_thumb.png',
    description: 'Dainty dusty rose ribbed knit wrap top with romantic side ribbon tie.',
    zIndex: 25,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'top_tata_puff_blouse',
    name: 'Romantic Puff Artist Blouse',
    category: 'tops',
    imageUrl: '/assets/dressup/tops/top_tata_puff_blouse.png',
    thumbnailUrl: '/assets/dressup/tops/top_tata_puff_blouse_thumb.png',
    description: 'Crisp ivory blouse with generous puff sleeves, scalloped lace collar, and pearl buttons.',
    zIndex: 25,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'top_tata_painter_apron',
    name: "Linen Painter's Studio Apron",
    category: 'outerwear',
    imageUrl: '/assets/dressup/tops/top_tata_painter_apron.png',
    thumbnailUrl: '/assets/dressup/tops/top_tata_painter_apron_thumb.png',
    description: 'French linen studio apron with real oil paint smudges and brushes in the front pocket!',
    zIndex: 28,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'top_tata_knit_cardigan',
    name: 'Floral Embroidered Cardigan',
    category: 'tops',
    imageUrl: '/assets/dressup/tops/top_tata_knit_cardigan.png',
    thumbnailUrl: '/assets/dressup/tops/top_tata_knit_cardigan_thumb.png',
    description: 'Chunky pastel lilac knit cardigan embroidered with dainty white daisies.',
    zIndex: 26,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },

  // ==========================================
  // BOTTOMS: BOYISH CARGOS & ART SKIRTS (Z: 20)
  // ==========================================
  {
    id: 'bottom_yeka_cargo_pants',
    name: 'Baggy Tactical Cargo Pants',
    category: 'bottoms',
    imageUrl: '/assets/dressup/bottoms/bottom_yeka_cargo_pants.png',
    thumbnailUrl: '/assets/dressup/bottoms/bottom_yeka_cargo_pants_thumb.png',
    description: 'Ultra-baggy olive sage Y2K cargo pants with utility 3D flap pockets and trailing tactical straps.',
    zIndex: 20,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'bottom_yeka_denim_jorts',
    name: 'Frayed Denim Skate Jorts',
    category: 'bottoms',
    imageUrl: '/assets/dressup/bottoms/bottom_yeka_denim_jorts.png',
    thumbnailUrl: '/assets/dressup/bottoms/bottom_yeka_denim_jorts_thumb.png',
    description: 'Baggy low-slung washed denim shorts with raw frayed fringe hem and studded leather belt.',
    zIndex: 20,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'bottom_yeka_camo_pants',
    name: 'Y2K Camouflage Parachute Pants',
    category: 'bottoms',
    imageUrl: '/assets/dressup/bottoms/bottom_yeka_camo_pants.png',
    thumbnailUrl: '/assets/dressup/bottoms/bottom_yeka_camo_pants_thumb.png',
    description: 'Loose streetwear camouflage parachute pants with relaxed gathering over shoes.',
    zIndex: 20,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'bottom_tata_pleated_plaid',
    name: 'Autumn Chestnut Tartan Skirt',
    category: 'bottoms',
    imageUrl: '/assets/dressup/bottoms/bottom_tata_pleated_plaid.png',
    thumbnailUrl: '/assets/dressup/bottoms/bottom_tata_pleated_plaid_thumb.png',
    description: 'Warm chestnut and cream pleated tartan mini skirt with romantic Parisian flair.',
    zIndex: 20,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'bottom_tata_lace_midi',
    name: 'Tiered Lace Trim Midi Skirt',
    category: 'bottoms',
    imageUrl: '/assets/dressup/bottoms/bottom_tata_lace_midi.png',
    thumbnailUrl: '/assets/dressup/bottoms/bottom_tata_lace_midi_thumb.png',
    description: 'Flowing romantic ivory tiered midi skirt trimmed with delicate vintage lace.',
    zIndex: 20,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'bottom_tata_tennis_skirt',
    name: 'Slate Pleated Tennis Skirt',
    category: 'bottoms',
    imageUrl: '/assets/dressup/bottoms/bottom_tata_tennis_skirt.png',
    thumbnailUrl: '/assets/dressup/bottoms/bottom_tata_tennis_skirt_thumb.png',
    description: 'High-waisted crisp pleated skirt in deep charcoal slate.',
    zIndex: 20,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },

  // ==========================================
  // DRESSES (Z: 26)
  // ==========================================
  {
    id: 'dress_tata_painter_smock',
    name: 'Sage Cottage Smock Dress',
    category: 'dresses',
    imageUrl: '/assets/dressup/dresses/dress_tata_painter_smock.png',
    thumbnailUrl: '/assets/dressup/dresses/dress_tata_painter_smock_thumb.png',
    description: 'Artistic sage green linen smock dress with gathered puff sleeves and sweetheart neckline.',
    zIndex: 26,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'dress_tata_silk_slip',
    name: 'Dusty Rose Silk Slip Dress',
    category: 'dresses',
    imageUrl: '/assets/dressup/dresses/dress_tata_silk_slip.png',
    thumbnailUrl: '/assets/dressup/dresses/dress_tata_silk_slip_thumb.png',
    description: 'Bias-cut dusty rose silk slip dress with delicate lace trim along neckline and hem.',
    zIndex: 26,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },

  // ==========================================
  // SHOES: CHUNKY SKATE & LACE MARY JANES (Z: 15)
  // ==========================================
  {
    id: 'shoes_yeka_chunky_skate',
    name: 'Chunky Y2K Platform Skate Sneakers',
    category: 'shoes',
    imageUrl: '/assets/dressup/shoes/shoes_yeka_chunky_skate.png',
    thumbnailUrl: '/assets/dressup/shoes/shoes_yeka_chunky_skate_thumb.png',
    description: 'Chunky 2000s platform skate sneakers with thick rubber soles and cobalt side wave stripes.',
    zIndex: 15,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'shoes_yeka_combat_boots',
    name: 'Heavy Lug-Sole Combat Boots',
    category: 'shoes',
    imageUrl: '/assets/dressup/shoes/shoes_yeka_combat_boots.png',
    thumbnailUrl: '/assets/dressup/shoes/shoes_yeka_combat_boots_thumb.png',
    description: 'Black matte leather combat boots with thick lug platform soles.',
    zIndex: 15,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'shoes_tata_mary_janes',
    name: 'Patent Mary Janes & Frill Socks',
    category: 'shoes',
    imageUrl: '/assets/dressup/shoes/shoes_tata_mary_janes.png',
    thumbnailUrl: '/assets/dressup/shoes/shoes_tata_mary_janes_thumb.png',
    description: 'Glossy black strap Mary Janes with crisp white ruffled lace ankle socks.',
    zIndex: 15,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'shoes_tata_ballet_flats',
    name: 'Satin Ballet Flats & Ankle Ribbons',
    category: 'shoes',
    imageUrl: '/assets/dressup/shoes/shoes_tata_ballet_flats.png',
    thumbnailUrl: '/assets/dressup/shoes/shoes_tata_ballet_flats_thumb.png',
    description: 'Blush pink satin ballerina slippers with criss-cross ribbons tied up the ankles.',
    zIndex: 15,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },

  // ==========================================
  // ACCESSORIES: Y2K BOYISH & GIRLY ART (Z: 30-50)
  // ==========================================
  {
    id: 'acc_yeka_headphones',
    name: 'Retro Silver Studio Headphones',
    category: 'props',
    imageUrl: '/assets/dressup/accessories/acc_yeka_headphones.png',
    thumbnailUrl: '/assets/dressup/accessories/acc_yeka_headphones_thumb.png',
    description: 'Vintage 2000s metallic over-ear headphones resting effortlessly around Yuki’s neck.',
    zIndex: 42,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'acc_yeka_sunglasses',
    name: 'Frameless Tinted Y2K Sunglasses',
    category: 'eyewear',
    imageUrl: '/assets/dressup/accessories/acc_yeka_sunglasses.png',
    thumbnailUrl: '/assets/dressup/accessories/acc_yeka_sunglasses_thumb.png',
    description: 'Chic frameless sunset-tinted gradient rectangular lenses with gold metal arms.',
    zIndex: 40,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'acc_yeka_chain_necklace',
    name: 'Silver Link Chain & Padlock',
    category: 'jewelry',
    imageUrl: '/assets/dressup/accessories/acc_yeka_chain_necklace.png',
    thumbnailUrl: '/assets/dressup/accessories/acc_yeka_chain_necklace_thumb.png',
    description: 'Chunky layered polished silver link chain with mini padlock pendant.',
    zIndex: 36,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'acc_yeka_digital_camera',
    name: 'Cyber-Shot Digital Camcorder',
    category: 'props',
    imageUrl: '/assets/dressup/accessories/acc_yeka_digital_camera.png',
    thumbnailUrl: '/assets/dressup/accessories/acc_yeka_digital_camera_thumb.png',
    description: 'Vintage silver 2000s pocket digital camera slung across the torso on a cobalt lanyard.',
    zIndex: 50,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'acc_tata_beret_brush',
    name: 'Wool Beret with Paintbrush',
    category: 'headwear',
    imageUrl: '/assets/dressup/accessories/acc_tata_beret_brush.png',
    thumbnailUrl: '/assets/dressup/accessories/acc_tata_beret_brush_thumb.png',
    description: 'Chocolate French wool beret tilted chicly with an artist’s paintbrush tucked into the fold!',
    zIndex: 45,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'acc_tata_palette_brushes',
    name: 'Artist Palette & Oil Brushes',
    category: 'props',
    imageUrl: '/assets/dressup/accessories/acc_tata_palette_brushes.png',
    thumbnailUrl: '/assets/dressup/accessories/acc_tata_palette_brushes_thumb.png',
    description: 'Handcrafted wooden artist palette with colorful oil paint dollops held gracefully in hand.',
    zIndex: 50,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'acc_tata_pearl_cross',
    name: 'Pearl Strand & Silver Cross',
    category: 'jewelry',
    imageUrl: '/assets/dressup/accessories/acc_tata_pearl_cross.png',
    thumbnailUrl: '/assets/dressup/accessories/acc_tata_pearl_cross_thumb.png',
    description: 'Hand-strung luminous freshwater pearls with a polished silver gothic cross pendant.',
    zIndex: 36,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'acc_tata_canvas_tote',
    name: 'Atelier Canvas Tote Bag',
    category: 'props',
    imageUrl: '/assets/dressup/accessories/acc_tata_canvas_tote.png',
    thumbnailUrl: '/assets/dressup/accessories/acc_tata_canvas_tote_thumb.png',
    description: 'Natural raw cotton canvas tote bag with a bound sketchbook poking out.',
    zIndex: 48,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'acc_tata_wire_glasses',
    name: 'Round Gold Wire Spectacles',
    category: 'eyewear',
    imageUrl: '/assets/dressup/accessories/acc_tata_wire_glasses.png',
    thumbnailUrl: '/assets/dressup/accessories/acc_tata_wire_glasses_thumb.png',
    description: 'Delicate round gold wire frames with anti-reflective glass lenses.',
    zIndex: 40,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'acc_tata_rose_blush',
    name: 'Soft Rosebud Cheek Blush',
    category: 'jewelry',
    imageUrl: '/assets/dressup/accessories/acc_tata_rose_blush.png',
    thumbnailUrl: '/assets/dressup/accessories/acc_tata_rose_blush_thumb.png',
    description: 'Gentle airbrushed rose tint to add natural healthy warmth to cheeks.',
    zIndex: 31,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'acc_tata_lip_ring',
    name: 'Metallic Silver Lip Ring',
    category: 'jewelry',
    imageUrl: '/assets/dressup/accessories/acc_tata_lip_ring.png',
    thumbnailUrl: '/assets/dressup/accessories/acc_tata_lip_ring_thumb.png',
    description: 'Iconic polished silver lower lip piercing stud.',
    zIndex: 32,
    isSnapLayer: true,
    forCharacters: ['girl-left'],
    defaultTransforms: {
      'girl-left': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },

  // ==========================================
  // FELINE WARDROBE (HACHI & RERU)
  // ==========================================
  {
    id: 'cat_reru_beaded_collar',
    name: 'Beaded Bell Collar ("R E R U")',
    category: 'feline',
    imageUrl: '/assets/dressup/cat/cat_reru_beaded_collar.png',
    characterImageUrls: {
      'cat-left': '/assets/dressup/cat/fit_hachi_beaded_collar.png',
      'cat-right': '/assets/dressup/cat/fit_reru_beaded_collar.png',
    },
    thumbnailUrl: '/assets/dressup/cat/cat_reru_beaded_collar_thumb.png',
    description: 'Colorful pastel beaded neck strap with "R E R U" beads and a tinkling gold bell!',
    zIndex: 30,
    isSnapLayer: true,
    forCharacters: ['cat-left', 'cat-right'],
    defaultTransforms: {
      'cat-left': { x: 50, y: 50, width: 100, rotation: 0 },
      'cat-right': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'cat_hachi_red_bow',
    name: 'Crimson Silk Kitten Bow',
    category: 'feline',
    imageUrl: '/assets/dressup/cat/cat_hachi_red_bow.png',
    characterImageUrls: {
      'cat-left': '/assets/dressup/cat/fit_hachi_red_bow.png',
      'cat-right': '/assets/dressup/cat/fit_reru_red_bow.png',
    },
    thumbnailUrl: '/assets/dressup/cat/cat_hachi_red_bow_thumb.png',
    description: 'Dainty red satin bow tie with gold center bell for sweet Hachi.',
    zIndex: 30,
    isSnapLayer: true,
    forCharacters: ['cat-left', 'cat-right'],
    defaultTransforms: {
      'cat-left': { x: 50, y: 50, width: 100, rotation: 0 },
      'cat-right': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'cat_hachi_flower_crown',
    name: 'Spring Buttercup Flower Crown',
    category: 'feline',
    imageUrl: '/assets/dressup/cat/cat_hachi_flower_crown.png',
    characterImageUrls: {
      'cat-left': '/assets/dressup/cat/fit_hachi_flower_crown.png',
      'cat-right': '/assets/dressup/cat/fit_reru_flower_crown.png',
    },
    thumbnailUrl: '/assets/dressup/cat/cat_hachi_flower_crown_thumb.png',
    description: 'Handwoven circlet of pastel blossoms and golden flower beads for sweet Hachi.',
    zIndex: 45,
    isSnapLayer: true,
    forCharacters: ['cat-left', 'cat-right'],
    defaultTransforms: {
      'cat-left': { x: 50, y: 50, width: 100, rotation: 0 },
      'cat-right': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'cat_reru_french_beret',
    name: 'Tiny Parisian Wool Beret',
    category: 'feline',
    imageUrl: '/assets/dressup/cat/cat_reru_french_beret.png',
    characterImageUrls: {
      'cat-left': '/assets/dressup/cat/fit_hachi_french_beret.png',
      'cat-right': '/assets/dressup/cat/fit_reru_french_beret.png',
    },
    thumbnailUrl: '/assets/dressup/cat/cat_reru_french_beret_thumb.png',
    description: 'Chic chocolate wool beret tilted playfully between Reru’s ginger ears.',
    zIndex: 45,
    isSnapLayer: true,
    forCharacters: ['cat-left', 'cat-right'],
    defaultTransforms: {
      'cat-left': { x: 50, y: 50, width: 100, rotation: 0 },
      'cat-right': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'cat_cableknit_sweater',
    name: 'Cozy Cableknit Knit Sweater',
    category: 'feline',
    imageUrl: '/assets/dressup/cat/cat_cableknit_sweater.png',
    characterImageUrls: {
      'cat-left': '/assets/dressup/cat/fit_hachi_cableknit_sweater.png',
      'cat-right': '/assets/dressup/cat/fit_reru_cableknit_sweater.png',
    },
    thumbnailUrl: '/assets/dressup/cat/cat_cableknit_sweater_thumb.png',
    description: 'Plush cream knit turtleneck pet sweater with cableknit braid ribbing.',
    zIndex: 25,
    isSnapLayer: true,
    forCharacters: ['cat-left', 'cat-right'],
    defaultTransforms: {
      'cat-left': { x: 50, y: 50, width: 100, rotation: 0 },
      'cat-right': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'cat_denim_vest',
    name: 'Vintage Skate Denim Vest',
    category: 'feline',
    imageUrl: '/assets/dressup/cat/cat_denim_vest.png',
    characterImageUrls: {
      'cat-left': '/assets/dressup/cat/fit_hachi_denim_vest.png',
      'cat-right': '/assets/dressup/cat/fit_reru_denim_vest.png',
    },
    thumbnailUrl: '/assets/dressup/cat/cat_denim_vest_thumb.png',
    description: 'Cool washed blue denim pet vest with brass snaps and gold contrast stitching.',
    zIndex: 26,
    isSnapLayer: true,
    forCharacters: ['cat-left', 'cat-right'],
    defaultTransforms: {
      'cat-left': { x: 50, y: 50, width: 100, rotation: 0 },
      'cat-right': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'cat_artist_smock',
    name: 'Montmartre Painter Smock',
    category: 'feline',
    imageUrl: '/assets/dressup/cat/cat_artist_smock.png',
    characterImageUrls: {
      'cat-left': '/assets/dressup/cat/fit_hachi_artist_smock.png',
      'cat-right': '/assets/dressup/cat/fit_reru_artist_smock.png',
    },
    thumbnailUrl: '/assets/dressup/cat/cat_artist_smock_thumb.png',
    description: 'Dainty cream linen pet apron with pastel watercolor paint daubs and front pocket with paintbrush.',
    zIndex: 25,
    isSnapLayer: true,
    forCharacters: ['cat-left', 'cat-right'],
    defaultTransforms: {
      'cat-left': { x: 50, y: 50, width: 100, rotation: 0 },
      'cat-right': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'cat_round_glasses',
    name: 'Round Gold Wire Spectacles',
    category: 'feline',
    imageUrl: '/assets/dressup/cat/cat_round_glasses.png',
    characterImageUrls: {
      'cat-left': '/assets/dressup/cat/fit_hachi_round_glasses.png',
      'cat-right': '/assets/dressup/cat/fit_reru_round_glasses.png',
    },
    thumbnailUrl: '/assets/dressup/cat/cat_round_glasses_thumb.png',
    description: 'Mini round gold wire glasses resting gently over the kitten’s eyes.',
    zIndex: 50,
    isSnapLayer: true,
    forCharacters: ['cat-left', 'cat-right'],
    defaultTransforms: {
      'cat-left': { x: 50, y: 50, width: 100, rotation: 0 },
      'cat-right': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
  {
    id: 'cat_velvet_choker',
    name: 'Dusty Rose Velvet Heart Choker',
    category: 'feline',
    imageUrl: '/assets/dressup/cat/cat_velvet_choker.png',
    characterImageUrls: {
      'cat-left': '/assets/dressup/cat/fit_hachi_velvet_choker.png',
      'cat-right': '/assets/dressup/cat/fit_reru_velvet_choker.png',
    },
    thumbnailUrl: '/assets/dressup/cat/cat_velvet_choker_thumb.png',
    description: 'Dainty rose velvet collar with drop pearl heart pendant.',
    zIndex: 30,
    isSnapLayer: true,
    forCharacters: ['cat-left', 'cat-right'],
    defaultTransforms: {
      'cat-left': { x: 50, y: 50, width: 100, rotation: 0 },
      'cat-right': { x: 50, y: 50, width: 100, rotation: 0 },
    },
  },
];

export const WARDROBE_ITEMS: WardrobeItem[] = RAW_WARDROBE_ITEMS.map(item => ({
  ...item,
  imageUrl: assetUrl(item.imageUrl),
  thumbnailUrl: item.thumbnailUrl ? assetUrl(item.thumbnailUrl) : item.thumbnailUrl,
  characterImageUrls: item.characterImageUrls
    ? Object.fromEntries(
        Object.entries(item.characterImageUrls).map(([charId, url]) => [charId, assetUrl(url)])
      )
    : undefined,
}));

export const OUTFIT_PRESETS: OutfitPreset[] = [
  // ==========================================
  // YEKA (BOYISH & Y2K LOOKS)
  // ==========================================
  {
    id: 'preset_yeka_cyber_y2k',
    name: 'Cyber Y2K Streetwear',
    characterId: 'girl-left',
    description: 'Yuki’s signature look: shaggy wolfcut, Cyber Star baby tee, baggy tactical cargo pants, chunky skate sneakers, retro silver headphones, and chain necklace.',
    itemIds: [
      'hair_yeka_wolfcut',
      'top_yeka_baby_tee',
      'bottom_yeka_cargo_pants',
      'shoes_yeka_chunky_skate',
      'acc_yeka_headphones',
      'acc_yeka_chain_necklace',
    ],
  },
  {
    id: 'preset_yeka_skater_boyish',
    name: 'Boyish Skatepark Rebel',
    characterId: 'girl-left',
    description: 'Slouch beanie over wolfcut, oversized skate jersey #02, frayed denim jorts, chunky platform sneakers, and digital camcorder.',
    itemIds: [
      'hair_yeka_beanie',
      'top_yeka_oversized_jersey',
      'bottom_yeka_denim_jorts',
      'shoes_yeka_chunky_skate',
      'acc_yeka_digital_camera',
    ],
  },
  {
    id: 'preset_yeka_midnight_grunge',
    name: 'Midnight Grunge City',
    characterId: 'girl-left',
    description: 'Shaggy wolfcut, washed grunge band tee, camo parachute pants, heavy combat boots, tinted Y2K sunglasses, and retro headphones.',
    itemIds: [
      'hair_yeka_wolfcut',
      'top_yeka_vintage_tee',
      'bottom_yeka_camo_pants',
      'shoes_yeka_combat_boots',
      'acc_yeka_sunglasses',
      'acc_yeka_headphones',
    ],
  },

  // ==========================================
  // HACHI & RERU (FELINE LOOKS)
  // ==========================================
  {
    id: 'preset_hachi_garden',
    name: 'Flower Garden Calico',
    characterId: 'cat-left',
    description: 'Spring buttercup flower crown with velvet heart choker for sweet calico kitten Hachi.',
    itemIds: ['cat_hachi_flower_crown', 'cat_velvet_choker'],
  },
  {
    id: 'preset_hachi_cozy',
    name: 'Cozy Atelier Knit',
    characterId: 'cat-left',
    description: 'Cream cableknit turtleneck sweater, crimson silk bow, and round gold spectacles.',
    itemIds: ['cat_cableknit_sweater', 'cat_hachi_red_bow', 'cat_round_glasses'],
  },
  {
    id: 'preset_reru_dapper',
    name: 'Dapper Beaded Tabby',
    characterId: 'cat-right',
    description: 'Signature "R E R U" beaded collar with golden bell and tiny tilted French beret.',
    itemIds: ['cat_reru_beaded_collar', 'cat_reru_french_beret'],
  },
  {
    id: 'preset_reru_painter',
    name: 'Montmartre Painter Kitten',
    characterId: 'cat-right',
    description: 'Linen painter apron with paint smudges, French beret, and round spectacles.',
    itemIds: ['cat_artist_smock', 'cat_reru_french_beret', 'cat_round_glasses'],
  },
  {
    id: 'preset_reru_street',
    name: 'Streetwear Denim Tabby',
    characterId: 'cat-right',
    description: 'Vintage washed denim vest with signature "R E R U" beaded bell collar.',
    itemIds: ['cat_denim_vest', 'cat_reru_beaded_collar'],
  },
];
