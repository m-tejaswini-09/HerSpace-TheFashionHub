import { getVariantPricing } from './variantPricing';
import type {
  HerSpaceDB,
  Product,
  ProductOptionDefinition,
  ProductVariant,
} from './types';

function slugCode(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 18) || 'STD';
}

function deterministicStock(seed: number, idx: number): number {
  return 8 + ((seed * 7 + idx * 13) % 24);
}

const COLOUR_HEX: Record<string, string> = {
  Black: '#1E1B1C',
  Ivory: '#F2ECE4',
  Champagne: '#E5D3BE',
  'Rose Gold': '#CFA08C',
  Gold: '#C9A25B',
  Silver: '#BFC4C9',
  Nude: '#D8B5A0',
  Blush: '#DFB6B2',
  Burgundy: '#6B243B',
  Tan: '#A87650',
  Brown: '#6E4A36',
  Tortoiseshell: '#6B4226',
  Emerald: '#2E6250',
  Navy: '#26344A',
  Taupe: '#9C8B7E',
  Sage: '#8FA08E',
};

function makeOptionValues(values: string[], withHex = false) {
  return values.map((v) => ({
    value: v,
    hex: withHex ? COLOUR_HEX[v] || '#C9B7AA' : undefined,
  }));
}

function inferSizeChartKey(prod: Product): string | undefined {
  const sub = prod.subcategory.toLowerCase();
  const name = prod.name.toLowerCase();

  if (sub === 'dresses' || sub === 'tops' || sub === 'ethnic wear' || sub === 'co-ord sets' || sub === 'sleepwear' || sub === 'loungewear' || sub === 'lingerie' || sub === 'sports bras' || sub === 'seamless essentials') {
    if (/(jean|trouser|pant|legging|bottom|palazzo)/i.test(name)) return 'jeans-trousers';
    return 'dresses-tops';
  }
  if (sub === 'leggings' || sub === 'gym essentials') return 'jeans-trousers';
  if (sub === 'footwear') return 'footwear';
  if (sub === 'jewellery') {
    if (/\brings?\b/i.test(name) && !/earring/i.test(name)) return 'rings';
    if (/(bracelet|bangle|cuff)/i.test(name)) return 'bracelets-bangles';
    return undefined;
  }
  if (sub === 'watches') return 'watches';
  if (sub === 'sunglasses') return 'sunglasses';
  if (sub === 'belts' || /\bbelts?\b/i.test(name)) return 'belts';
  if (sub === 'hats' || /\b(hat|cap|beanie)\b/i.test(name)) return 'hats';
  return undefined;
}

function buildVariantsForProduct(prod: Product): {
  optionDefinitions: ProductOptionDefinition[];
  productVariants: ProductVariant[];
  sizeChartKey?: string;
} {
  const sub = prod.subcategory.toLowerCase();
  const name = prod.name.toLowerCase();
  const baseImgs = prod.images && prod.images.length > 0 ? [...prod.images] : [];
  const sizeChartKey = inferSizeChartKey(prod);

  // 1) Products with explicit Lipstick / Lip gloss / Blush / Complexion shades
  if (prod.shades && prod.shades.length > 0) {
    const optionDefinitions: ProductOptionDefinition[] = [
      {
        key: 'shade',
        label: 'Shade',
        displayType: 'swatch',
        required: true,
        values: prod.shades.map((s) => ({
          value: s.name,
          hex: s.hex,
          finish: s.finish || prod.finish,
          swatchImageUrl: s.imageUrl || baseImgs[0],
        })),
      },
    ];
    const productVariants: ProductVariant[] = prod.shades.map((s, idx) => {
      const stk = s.inStock === false ? 0 : deterministicStock(prod.id, idx);
      return {
        id: `${prod.sku}-SH-${idx + 1}`,
        productId: prod.id,
        sku: `${prod.sku}-${slugCode(s.name)}`,
        options: { shade: s.name },
        label: `${s.name}${s.finish || prod.finish ? ` · ${s.finish || prod.finish}` : ''}`,
        price: prod.price,
        originalPrice: prod.originalPrice,
        stockQuantity: stk,
        availability: stk > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
        images: s.imageUrl ? [s.imageUrl] : baseImgs,
        shadeHex: s.hex,
        finish: s.finish || prod.finish,
      };
    });
    return { optionDefinitions, productVariants, sizeChartKey };
  }

  // 2) Dresses, Tops, Ethnic Wear, Activewear, Innerwear
  if (
    prod.categoryId === 6 ||
    prod.categoryId === 7 ||
    sub === 'dresses' ||
    sub === 'tops' ||
    sub === 'ethnic wear'
  ) {
    const isBottom = sub === 'leggings' || /(jean|trouser|pant|legging)/i.test(name);
    const sizes = isBottom ? ['26 / XS', '28 / S', '30 / M', '32 / L', '34 / XL'] : ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    const colours = sub === 'ethnic wear'
      ? ['Ivory', 'Rose Gold', 'Burgundy']
      : ['Black', 'Ivory', 'Blush'];
    const material = sub === 'ethnic wear' ? 'Silk Blend' : sub === 'dresses' ? 'Crepe Satin' : prod.categoryId === 7 ? '4-Way Stretch Knit' : 'Breathable Cotton';

    const optionDefinitions: ProductOptionDefinition[] = [
      { key: 'size', label: 'Size', displayType: 'button', required: true, values: makeOptionValues(sizes) },
      { key: 'colour', label: 'Colour', displayType: 'swatch', required: true, values: makeOptionValues(colours, true) },
      { key: 'material', label: 'Fabric / Material', displayType: 'button', required: false, values: [{ value: material }] },
    ];
    const productVariants: ProductVariant[] = [];
    sizes.forEach((sz, si) => {
      colours.forEach((col, ci) => {
        const stk = deterministicStock(prod.id, si * 5 + ci);
        productVariants.push({
          id: `${prod.sku}-${slugCode(sz)}-${slugCode(col)}`,
          productId: prod.id,
          sku: `${prod.sku}-${slugCode(sz)}-${slugCode(col)}`,
          options: { size: sz, colour: col, material },
          label: `${sz} / ${col}`,
          price: prod.price,
          originalPrice: prod.originalPrice,
          stockQuantity: stk,
          availability: stk > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
          images: baseImgs,
          shadeHex: COLOUR_HEX[col],
        });
      });
    });
    return { optionDefinitions, productVariants, sizeChartKey };
  }

  // 3) Footwear (EU/UK/US systems + colour + material)
  if (sub === 'footwear') {
    const sizes = ['UK 3 / EU 36', 'UK 4 / EU 37', 'UK 5 / EU 38', 'UK 6 / EU 39', 'UK 7 / EU 40', 'UK 8 / EU 41'];
    const colours = ['Black', 'Nude', 'Champagne'];
    const material = /(sneaker|trainer)/i.test(name) ? 'Vegan Leather & Mesh' : 'Supple Vegan Leather';
    const optionDefinitions: ProductOptionDefinition[] = [
      { key: 'size', label: 'Shoe Size (UK / EU)', displayType: 'button', required: true, values: makeOptionValues(sizes) },
      { key: 'colour', label: 'Colour', displayType: 'swatch', required: true, values: makeOptionValues(colours, true) },
    ];
    const productVariants: ProductVariant[] = [];
    sizes.forEach((sz, si) => {
      colours.forEach((col, ci) => {
        const stk = deterministicStock(prod.id, si * 3 + ci);
        productVariants.push({
          id: `${prod.sku}-FW-${si + 1}-${ci + 1}`,
          productId: prod.id,
          sku: `${prod.sku}-${slugCode(sz)}-${slugCode(col)}`,
          options: { size: sz, colour: col },
          label: `${sz} / ${col}`,
          price: prod.price,
          originalPrice: prod.originalPrice,
          stockQuantity: stk,
          availability: 'IN_STOCK',
          images: baseImgs,
          shadeHex: COLOUR_HEX[col],
          dimensions: material,
        });
      });
    });
    return { optionDefinitions, productVariants, sizeChartKey: 'footwear' };
  }

  // 4) Handbags (size, colour, material, dimensions)
  if (sub === 'handbags') {
    const bagSizes = /(clutch|mini|sling)/i.test(name)
      ? ['Mini', 'Small']
      : /(tote|shopper)/i.test(name)
        ? ['Medium', 'Large']
        : ['Small', 'Medium'];
    const colours = ['Black', 'Tan', 'Ivory'];
    const dimsBySize: Record<string, string> = {
      Mini: '18 × 12 × 6 cm · 110 cm strap',
      Small: '24 × 16 × 8 cm · 112 cm strap',
      Medium: '31 × 22 × 11 cm · 108 cm strap',
      Large: '38 × 28 × 14 cm · 26 cm handle drop',
    };
    const optionDefinitions: ProductOptionDefinition[] = [
      { key: 'size', label: 'Bag Size', displayType: 'button', required: true, values: makeOptionValues(bagSizes) },
      { key: 'colour', label: 'Colour', displayType: 'swatch', required: true, values: makeOptionValues(colours, true) },
    ];
    const productVariants: ProductVariant[] = [];
    bagSizes.forEach((sz, si) => {
      colours.forEach((col, ci) => {
        const addPrice = si * 400;
        const stk = deterministicStock(prod.id, si * 4 + ci);
        productVariants.push({
          id: `${prod.sku}-BG-${si + 1}-${ci + 1}`,
          productId: prod.id,
          sku: `${prod.sku}-${slugCode(sz)}-${slugCode(col)}`,
          options: { size: sz, colour: col },
          label: `${sz} / ${col}`,
          price: prod.price + addPrice,
          originalPrice: prod.originalPrice + addPrice,
          stockQuantity: stk,
          availability: 'IN_STOCK',
          images: baseImgs,
          shadeHex: COLOUR_HEX[col],
          dimensions: dimsBySize[sz] || '28 × 18 × 9 cm',
        });
      });
    });
    return { optionDefinitions, productVariants, sizeChartKey: undefined };
  }

  // 5) Jewellery (Rings, Bracelets/Bangles, Necklaces, Earrings)
  if (sub === 'jewellery') {
    const isRing = /\brings?\b/i.test(name) && !/earring/i.test(name);
    const isBracelet = /(bracelet|bangle|cuff)/i.test(name);
    const isNecklace = /(necklace|choker|lariat|pendant|chain)/i.test(name);

    if (isRing) {
      const sizes = ['US 5 / IN 9', 'US 6 / IN 12', 'US 7 / IN 14', 'US 8 / IN 17', 'Adjustable'];
      const materials = ['Gold', 'Rose Gold'];
      return {
        optionDefinitions: [
          { key: 'size', label: 'Ring Size', displayType: 'button', required: true, values: makeOptionValues(sizes) },
          { key: 'material', label: 'Finish', displayType: 'swatch', required: true, values: makeOptionValues(materials, true) },
        ],
        productVariants: sizes.flatMap((sz, si) =>
          materials.map((mat, mi) => ({
            id: `${prod.sku}-RG-${si + 1}-${mi + 1}`,
            productId: prod.id,
            sku: `${prod.sku}-${slugCode(sz)}-${slugCode(mat)}`,
            options: { size: sz, material: mat },
            label: `${sz} / ${mat}`,
            price: prod.price,
            originalPrice: prod.originalPrice,
            stockQuantity: deterministicStock(prod.id, si * 2 + mi),
            availability: 'IN_STOCK' as const,
            images: baseImgs,
            shadeHex: COLOUR_HEX[mat],
          })),
        ),
        sizeChartKey: 'rings',
      };
    }

    if (isBracelet) {
      const sizes = ['Small (15 cm)', 'Medium (16.5 cm)', 'Large (18 cm)', 'Adjustable'];
      const materials = ['Gold', 'Silver'];
      return {
        optionDefinitions: [
          { key: 'size', label: 'Wrist Size', displayType: 'button', required: true, values: makeOptionValues(sizes) },
          { key: 'material', label: 'Finish', displayType: 'swatch', required: true, values: makeOptionValues(materials, true) },
        ],
        productVariants: sizes.flatMap((sz, si) =>
          materials.map((mat, mi) => ({
            id: `${prod.sku}-BR-${si + 1}-${mi + 1}`,
            productId: prod.id,
            sku: `${prod.sku}-${slugCode(sz)}-${slugCode(mat)}`,
            options: { size: sz, material: mat },
            label: `${sz} / ${mat}`,
            price: prod.price,
            originalPrice: prod.originalPrice,
            stockQuantity: deterministicStock(prod.id, si * 2 + mi),
            availability: 'IN_STOCK' as const,
            images: baseImgs,
            shadeHex: COLOUR_HEX[mat],
          })),
        ),
        sizeChartKey: 'bracelets-bangles',
      };
    }

    if (isNecklace) {
      const lengths = ['16 in (Choker)', '18 in (Princess)', '20 in (Matinee)'];
      const materials = ['Gold', 'Rose Gold'];
      return {
        optionDefinitions: [
          { key: 'length', label: 'Chain Length', displayType: 'button', required: true, values: makeOptionValues(lengths) },
          { key: 'material', label: 'Finish', displayType: 'swatch', required: true, values: makeOptionValues(materials, true) },
        ],
        productVariants: lengths.flatMap((ln, li) =>
          materials.map((mat, mi) => ({
            id: `${prod.sku}-NK-${li + 1}-${mi + 1}`,
            productId: prod.id,
            sku: `${prod.sku}-${slugCode(ln)}-${slugCode(mat)}`,
            options: { length: ln, material: mat },
            label: `${ln} / ${mat}`,
            price: prod.price + li * 150,
            originalPrice: prod.originalPrice + li * 150,
            stockQuantity: deterministicStock(prod.id, li * 2 + mi),
            availability: 'IN_STOCK' as const,
            images: baseImgs,
            shadeHex: COLOUR_HEX[mat],
          })),
        ),
      };
    }

    // Earrings
    const finishes = ['Gold', 'Rose Gold', 'Silver'];
    const designs = ['Standard Drop', 'Petite Pair'];
    return {
      optionDefinitions: [
        { key: 'material', label: 'Metal Finish', displayType: 'swatch', required: true, values: makeOptionValues(finishes, true) },
        { key: 'design', label: 'Design Size', displayType: 'button', required: true, values: makeOptionValues(designs) },
      ],
      productVariants: finishes.flatMap((mat, mi) =>
        designs.map((ds, di) => ({
          id: `${prod.sku}-ER-${mi + 1}-${di + 1}`,
          productId: prod.id,
          sku: `${prod.sku}-${slugCode(mat)}-${slugCode(ds)}`,
          options: { material: mat, design: ds },
          label: `${mat} / ${ds}`,
          price: prod.price,
          originalPrice: prod.originalPrice,
          stockQuantity: deterministicStock(prod.id, mi * 2 + di),
          availability: 'IN_STOCK' as const,
          images: baseImgs,
          shadeHex: COLOUR_HEX[mat],
        })),
      ),
    };
  }

  // 6) Watches (dial size + strap colour/material)
  if (sub === 'watches') {
    const dials = ['28 mm', '32 mm', '36 mm'];
    const straps = ['Rose Gold', 'Silver', 'Tan'];
    return {
      optionDefinitions: [
        { key: 'dial', label: 'Dial Size', displayType: 'button', required: true, values: makeOptionValues(dials) },
        { key: 'colour', label: 'Strap Colour', displayType: 'swatch', required: true, values: makeOptionValues(straps, true) },
      ],
      productVariants: dials.flatMap((dl, di) =>
        straps.map((st, si) => ({
          id: `${prod.sku}-WT-${di + 1}-${si + 1}`,
          productId: prod.id,
          sku: `${prod.sku}-${slugCode(dl)}-${slugCode(st)}`,
          options: { dial: dl, colour: st },
          label: `${dl} / ${st}`,
          price: prod.price,
          originalPrice: prod.originalPrice,
          stockQuantity: deterministicStock(prod.id, di * 3 + si),
          availability: 'IN_STOCK' as const,
          images: baseImgs,
          shadeHex: COLOUR_HEX[st],
          dimensions: `${dl} case · ${st} strap`,
        })),
      ),
      sizeChartKey: 'watches',
    };
  }

  // 7) Sunglasses (frame size + frame/lens colour)
  if (sub === 'sunglasses') {
    const frames = ['Small (49-18-140)', 'Medium (52-18-140)', 'Wide (55-19-145)'];
    const colours = ['Black', 'Tortoiseshell', 'Champagne'];
    return {
      optionDefinitions: [
        { key: 'size', label: 'Frame Size', displayType: 'button', required: true, values: makeOptionValues(frames) },
        { key: 'colour', label: 'Frame & Lens', displayType: 'swatch', required: true, values: makeOptionValues(colours, true) },
      ],
      productVariants: frames.flatMap((fr, fi) =>
        colours.map((col, ci) => ({
          id: `${prod.sku}-SG-${fi + 1}-${ci + 1}`,
          productId: prod.id,
          sku: `${prod.sku}-${slugCode(fr)}-${slugCode(col)}`,
          options: { size: fr, colour: col },
          label: `${fr} / ${col}`,
          price: prod.price,
          originalPrice: prod.originalPrice,
          stockQuantity: deterministicStock(prod.id, fi * 3 + ci),
          availability: 'IN_STOCK' as const,
          images: baseImgs,
          shadeHex: COLOUR_HEX[col],
          dimensions: fr,
        })),
      ),
      sizeChartKey: 'sunglasses',
    };
  }

  // 8) Default: Volume / Pack Size / Standard options (Skincare, Haircare, Personal Care, Tools, Makeup non-shade)
  const rawVars = prod.variants && prod.variants.length > 0 ? prod.variants : ['Standard'];
  const isSingleVolume = rawVars.some((v) => /\d+\s*(ml|g|oz|l|gm|pack)/i.test(v));
  const label = isSingleVolume ? 'Pack Size / Volume' : 'Option';

  const optionDefinitions: ProductOptionDefinition[] = [
    {
      key: 'size',
      label,
      displayType: rawVars.length > 5 ? 'dropdown' : 'button',
      required: rawVars.length > 1,
      values: makeOptionValues(rawVars),
    },
  ];
  const productVariants: ProductVariant[] = rawVars.map((v, idx) => {
    const pricing = getVariantPricing(prod.price, prod.originalPrice, rawVars, v);
    const stk = deterministicStock(prod.id, idx);
    return {
      id: `${prod.sku}-V${idx + 1}`,
      productId: prod.id,
      sku: `${prod.sku}-${slugCode(v)}`,
      options: { size: v },
      label: v,
      price: pricing.price,
      originalPrice: pricing.originalPrice,
      stockQuantity: stk,
      availability: stk > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
      images: baseImgs,
    };
  });

  return { optionDefinitions, productVariants, sizeChartKey };
}

export function applyUniversalVariants(db: HerSpaceDB): boolean {
  let changed = false;
  for (const prod of db.products) {
    // Preserve explicitly configured variants (e.g. curated 90 foundation shades or Admin overrides)
    if (
      Array.isArray(prod.productVariants) &&
      prod.productVariants.length > 0 &&
      Array.isArray(prod.optionDefinitions) &&
      prod.optionDefinitions.length > 0
    ) {
      const inferredKey = inferSizeChartKey(prod);
      if (inferredKey && !prod.sizeChartKey) {
        prod.sizeChartKey = inferredKey;
        changed = true;
      }
      continue;
    }

    const built = buildVariantsForProduct(prod);
    prod.optionDefinitions = built.optionDefinitions;
    prod.productVariants = built.productVariants;
    if (built.sizeChartKey) {
      prod.sizeChartKey = built.sizeChartKey;
    }
    changed = true;
  }
  return changed;
}
