import { Injectable, Logger } from "@nestjs/common";

// Static dictionary for known DB content (seed data) - Spanish -> English
const DB_DICTIONARY: Record<string, string> = {
  // Generations
  "Generación 01": "Generation 01",
  "La primera generación del universo VYRA.": "The first generation of the VYRA universe.",

  // Collections
  "El Despertar de Nexa": "The Awakening of Nexa",
  "Colección inaugural del universo VYRA.": "Inaugural collection of the VYRA universe.",

  // Biomes
  "Bosque Etéreo": "Ethereal Forest",
  "Llanura Celeste": "Celestial Plain",
  "Cráter Ígneo": "Igneous Crater",
  "Yermo Rocoso": "Rocky Wasteland",
  "Caverna Profunda": "Deep Cavern",
  "Abismo Marino": "Marine Abyss",
  "Dominio Umbrío": "Umbral Dominion",
  "Cenit Radiante": "Radiant Zenith",

  // Packs
  "Sobre Nexa": "Nexa Pack",
  "Un sobre de la colección El Despertar de Nexa.": "A pack from The Awakening of Nexa collection.",

  // Lore titles
  "Capítulo I — El Despertar de Nexa": "Chapter I — The Awakening of Nexa",
  "Capítulo II — La Fragmentación": "Chapter II — The Fragmentation",
  "Capítulo III — Los Núcleos": "Chapter III — The Cores",

  // Lore content
  "Cuando el núcleo Aether se fragmentó, el eco de Nexa despertó a las criaturas que dormían entre los biomas. El Bosque Etéreo fue el primero en responder, y de su luz nació Nexa, la primera de los Wisp.":
    "When the Aether core fragmented, the echo of Nexa awakened the creatures sleeping between biomes. The Ethereal Forest was the first to respond, and from its light was born Nexa, the first of the Wisp.",
  "La fragmentación dividió el mundo en seis biomas: el Bosque Etéreo, el Cráter Ígneo, el Yermo Rocoso, el Abismo Marino, el Dominio Umbrío y el Cenit Radiante. Cada uno alberga un núcleo distinto.":
    "The fragmentation divided the world into six biomes: the Ethereal Forest, the Igneous Crater, the Rocky Wasteland, the Marine Abyss, the Umbral Dominion and the Radiant Zenith. Each harbors a distinct core.",
  "Aether, Pyros, Terra, Aqua, Umbra y Lumen son los seis núcleos primigenios. Cada criatura de VYRA está ligada a uno de ellos, y su poder define su esencia.":
    "Aether, Pyros, Terra, Aqua, Umbra and Lumen are the six primordial cores. Each VYRA creature is bound to one of them, and its power defines its essence.",

  // Creature descriptions (template)
  // Generic pattern: "Nexa, una criatura de núcleo AETHER que habita en Bosque Etéreo."
  // We handle via function, not static

  // Missions
  "Abre tu primer sobre": "Open your first pack",
  "Abre 1 sobre para completar la misión.": "Open 1 pack to complete the mission.",
  "Coleccionista de sobres": "Pack collector",
  "Abre 5 sobres en total.": "Open 5 packs in total.",
  "Descubre 3 criaturas": "Discover 3 creatures",
  "Descubre 3 criaturas nuevas.": "Discover 3 new creatures.",

  // Events
  "Responde preguntas sobre el lore de Nexa.": "Answer questions about Nexa's lore.",
  "¿Qué ocurrió durante el incidente Nexa?": "What happened during the Nexa incident?",
  "El núcleo Aether se fragmentó": "The Aether core fragmented",
  "Nexa desapareció sin dejar rastro": "Nexa vanished without a trace",
  "Los biomas se fusionaron": "The biomes fused together",
  "Nada ocurrió": "Nothing happened",
  "¿Cuál es el núcleo de la criatura Nexa?": "What is Nexa's core?",
  "¿Qué bioma habita la criatura Volthra?": "Which biome does Volthra inhabit?",

  // Rarities (if needed)
  // Keep as is - already English

  // Other
  "Otras": "Others",
};

@Injectable()
export class TranslationService {
  private readonly logger = new Logger(TranslationService.name);
  private cache = new Map<string, string>();

  // Check if text looks like Spanish (heuristic) or should be translated
  private shouldTranslate(text: string, targetLang: string): boolean {
    if (!text || targetLang !== "en") return false;
    if (text.trim().length === 0) return false;
    // Don't translate proper nouns that are single word creature names? Keep them
    // But translate sentences
    return true;
  }

  // Translate using static dictionary first, then external API
  async translate(text: string | null | undefined, targetLang: string = "en"): Promise<string | null> {
    if (!text) return text as string | null;
    if (targetLang !== "en") return text;
    if (!this.shouldTranslate(text, targetLang)) return text;

    // Check static dictionary
    if (DB_DICTIONARY[text]) {
      return DB_DICTIONARY[text];
    }

    // Handle creature description pattern
    const creatureDescMatch = text.match(/^(.+), una criatura de núcleo (.+) que habita en (.+)\.$/);
    if (creatureDescMatch) {
      const name = creatureDescMatch[1] ?? "";
      const core = creatureDescMatch[2] ?? "";
      const biome = creatureDescMatch[3] ?? "";
      const translatedBiome = biome ? (DB_DICTIONARY[biome] ?? biome) : biome;
      return `${name}, a ${core} core creature that inhabits the ${translatedBiome}.`;
    }

    // Check cache
    const cacheKey = `${text}::${targetLang}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    // Try external API (MyMemory) - free, no key
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=es|en`;
      const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
      if (res.ok) {
        const data = (await res.json()) as { responseData?: { translatedText?: string }; responseStatus?: number };
        if (data.responseStatus === 200 && data.responseData?.translatedText) {
          const translated = data.responseData.translatedText;
          // MyMemory sometimes returns same text if not found, check
          if (translated && translated !== text) {
            this.cache.set(cacheKey, translated);
            // Also try to cache in Redis if available? For now in-memory
            return translated;
          }
        }
      }
    } catch (e) {
      this.logger.warn(`Translation failed for "${text.slice(0, 30)}...": ${e}`);
    }

    // Fallback: return original (Spanish) if translation not available
    // For UI, we could also just return original and let frontend handle
    // But we cache original to avoid repeated calls
    this.cache.set(cacheKey, text);
    return text;
  }

  async translateObject<T extends Record<string, unknown>>(
    obj: T,
    fields: (keyof T)[],
    targetLang: string,
  ): Promise<T> {
    if (targetLang !== "en") return obj;
    const result = { ...obj };
    for (const field of fields) {
      const val = obj[field];
      if (typeof val === "string") {
        result[field] = (await this.translate(val, targetLang)) as T[keyof T];
      }
    }
    return result;
  }

  // Batch translate for arrays
  async translateArray<T>(items: T[], fields: (keyof T)[], targetLang: string): Promise<T[]> {
    if (targetLang !== "en" || items.length === 0) return items;
    return Promise.all(items.map((item) => this.translateObject(item as Record<string, unknown>, fields as string[], targetLang) as Promise<T>));
  }
}
