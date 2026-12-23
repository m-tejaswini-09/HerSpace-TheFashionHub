import { GoogleGenAI } from '@google/genai';
import type { Product, UserProfile, Brand, Category } from './types';

let cachedClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedClient;
}

export function matchRelevantProducts(
  message: string,
  products: Product[],
  brands: Brand[],
  categories: Category[],
  profile?: UserProfile,
): Product[] {
  const lower = message.toLowerCase();
  const budgetMatch = message.match(/₹\s?([\d,]+)|rs\.?\s?([\d,]+)|under\s*([\d,]+)|budget\s*(?:of|is)?\s*₹?\s*([\d,]+)/i);
  const maxBudget = budgetMatch
    ? parseInt((budgetMatch[1] || budgetMatch[2] || budgetMatch[3] || budgetMatch[4]).replace(/,/g, ''), 10)
    : undefined;

  const keywords = lower
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);

  const scored = products
    .filter((p) => p.isActive && p.stockQuantity > 0 && p.isAiRecommended)
    .map((p) => {
      const brand = brands.find((b) => b.id === p.brandId)?.name || '';
      const category = categories.find((c) => c.id === p.categoryId)?.name || '';
      const haystack = [
        p.name,
        p.subcategory,
        p.description,
        p.ingredients,
        brand,
        category,
        ...p.skinTypes,
        ...p.hairTypes,
        ...p.occasions,
        ...p.tags,
      ]
        .join(' ')
        .toLowerCase();

      let score = p.isBestseller ? 1 : 0;
      if (brand && lower.includes(brand.toLowerCase())) {
        score += 18;
      }
      for (const word of keywords) {
        if (haystack.includes(word)) score += 3;
      }

      if (lower.includes('oily') && p.skinTypes.includes('oily')) score += 6;
      if (lower.includes('dry') && p.skinTypes.includes('dry')) score += 6;
      if ((lower.includes('acne') || lower.includes('pimple')) && p.skinTypes.includes('acne-prone')) score += 7;
      if (lower.includes('frizzy') && p.hairTypes.includes('frizzy')) score += 8;
      if ((lower.includes('eye cream') || lower.includes('under eye') || lower.includes('dark circle') || lower.includes('puffiness')) && p.subcategory.toLowerCase().includes('eye')) score += 12;
      if (lower.includes('exfoliant') && p.subcategory.toLowerCase().includes('exfoliant')) score += 10;
      if (lower.includes('balm') && p.subcategory.toLowerCase().includes('balm')) score += 10;
      if (lower.includes('essence') && p.subcategory.toLowerCase().includes('essence')) score += 10;
      if (lower.includes('sunscreen') && p.subcategory.toLowerCase().includes('sunscreen')) score += 10;
      if (lower.includes('serum') && p.subcategory.toLowerCase().includes('serum')) score += 9;
      if ((lower.includes('moisturizer') || lower.includes('cream')) && p.subcategory.toLowerCase().includes('moisturizer')) score += 9;
      if (lower.includes('toner') && p.subcategory.toLowerCase().includes('toner')) score += 9;
      if ((lower.includes('face wash') || lower.includes('cleanser')) && p.subcategory.toLowerCase().includes('face wash')) score += 9;
      if (lower.includes('foundation') && p.subcategory.toLowerCase().includes('foundation')) score += 11;
      if (lower.includes('concealer') && p.subcategory.toLowerCase().includes('concealer')) score += 11;
      if (lower.includes('eyeshadow') && p.subcategory.toLowerCase().includes('eyeshadow')) score += 11;
      if (lower.includes('mascara') && p.subcategory.toLowerCase().includes('mascara')) score += 10;
      if (lower.includes('lipstick') && p.subcategory.toLowerCase().includes('lipstick')) score += 10;
      if (lower.includes('blush') && p.subcategory.toLowerCase().includes('blush')) score += 10;
      if (lower.includes('shampoo') && p.subcategory.toLowerCase().includes('shampoo')) score += 11;
      if (lower.includes('conditioner') && p.subcategory.toLowerCase().includes('conditioner')) score += 11;
      if ((lower.includes('hair mask') || lower.includes('mask')) && p.subcategory.toLowerCase().includes('mask')) score += 9;
      if (lower.includes('wedding') && p.occasions.includes('wedding')) score += 6;
      if (lower.includes('college') && p.occasions.includes('college')) score += 6;
      if (lower.includes('perfume') || lower.includes('fragrance') || lower.includes('mist') || lower.includes('body butter') || lower.includes('body lotion')) {
        if (p.categoryId === 5) score += 9;
      }
      if (lower.includes('bag') || lower.includes('tote') || lower.includes('heels') || lower.includes('watch') || lower.includes('earring') || lower.includes('jewel') || lower.includes('outfit') || lower.includes('dress') || lower.includes('kurta')) {
        if (p.categoryId === 4) score += 9;
      }

      if (profile?.skinType && p.skinTypes.includes(profile.skinType.toLowerCase())) score += 2;
      if (profile?.hairType && p.hairTypes.includes(profile.hairType.toLowerCase())) score += 2;

      if (maxBudget && p.price <= maxBudget) score += 3;
      if (maxBudget && p.price > maxBudget) score -= 5;

      return { product: p, score };
    })
    .sort((a, b) => b.score - a.score);

  const chosen = scored.slice(0, 6).map((s) => s.product);
  if (maxBudget && maxBudget >= 500) {
    const within = chosen.filter((p) => p.price <= maxBudget);
    if (within.length >= 2) return within;
  }
  return chosen;
}

export interface BeautyAiResult {
  reply: string;
  recommendedProductIds: number[];
  errorCode?: string;
}

export async function generateBeautyConsultation(params: {
  message: string;
  history: { role: 'user' | 'assistant'; content: string }[];
  matchedProducts: Product[];
  brands: Brand[];
  categories: Category[];
  profile?: UserProfile;
}): Promise<BeautyAiResult> {
  const ai = getGeminiClient();
  if (!ai) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }

  const catalogContext = params.matchedProducts
    .map((p) => {
      const brand = params.brands.find((b) => b.id === p.brandId)?.name || 'HerSpace';
      const cat = params.categories.find((c) => c.id === p.categoryId)?.name || '';
      return `ID:${p.id} | ${p.name} by ${brand} | Category: ${cat} (${p.subcategory}) | Price: ₹${p.price} (MRP ₹${p.originalPrice}) | Skin: ${p.skinTypes.join(', ') || 'n/a'} | Hair: ${p.hairTypes.join(', ') || 'n/a'} | Occasions: ${p.occasions.join(', ')} | Ingredients: ${p.ingredients} | Benefits: ${p.benefits.join('; ')} | Usage: ${p.howToUse} | Variants: ${p.variants.join(', ')}`;
    })
    .join('\n');

  const profileSummary = params.profile
    ? `Customer Beauty Profile: Skin type=${params.profile.skinType || 'unspecified'}, Skin concerns=${params.profile.skinConcerns.join(', ') || 'none'}, Hair type=${params.profile.hairType || 'unspecified'}, Hair concerns=${params.profile.hairConcerns.join(', ') || 'none'}, Budget=${params.profile.shoppingBudget ? `₹${params.profile.shoppingBudget}` : 'unspecified'}, Preferred styles=${params.profile.preferredMakeupStyles.join(', ') || 'unspecified'}.`
    : 'Customer has not saved a beauty profile yet.';

  const systemInstruction = `You are HerSpace AI, the warm, knowledgeable personal beauty companion for HerSpace ("Her Beauty. Her Style. Her Space.").
Follow these rules strictly:
1. Only recommend products explicitly listed in the provided HerSpace Catalog below, referencing their exact names and ₹ prices. Never invent products, prices, or links.
2. Keep advice practical, structured, friendly, and concise (around 120–220 words). Use clean short lines or numbered steps rather than dense walls of text.
3. For routines, respect the customer's stated budget (in ₹) and clearly show the estimated total when recommending multiple items.
4. Explain key ingredients and why each product fits the user's concern, skin/hair type, or occasion.
5. Medical safety boundary: Never diagnose medical conditions or prescribe treatments. If the user asks about severe, persistent, painful, bleeding, or medical skin/scalp concerns, gently advise consulting a board-certified dermatologist.
6. Keep tone refined, reassuring, and feminine without excessive emojis.

${profileSummary}

Available HerSpace Database Products for this query:
${catalogContext}`;

  const recentHistory = params.history.slice(-6).map((m) => `${m.role === 'user' ? 'User' : 'HerSpace AI'}: ${m.content}`).join('\n');
  const promptInput = recentHistory
    ? `Recent conversation:\n${recentHistory}\n\nLatest user message: ${params.message}`
    : params.message;

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: promptInput,
    system_instruction: systemInstruction,
    generation_config: {
      thinking_level: 'low',
    },
    store: false,
  });

  const replyText = interaction.output_text?.trim();
  if (!replyText) {
    throw new Error('EMPTY_MODEL_RESPONSE');
  }

  // Only attach products actually mentioned by name or strongly matched
  const replyLower = replyText.toLowerCase();
  const mentioned = params.matchedProducts.filter((p) => {
    const words = p.name.toLowerCase().split(/\s+/).filter((w) => w.length > 4);
    return replyLower.includes(p.name.toLowerCase()) || words.slice(0, 2).every((w) => replyLower.includes(w));
  });

  const recommendedProductIds = (mentioned.length > 0 ? mentioned : params.matchedProducts.slice(0, 3)).map((p) => p.id);

  return {
    reply: replyText,
    recommendedProductIds,
  };
}
