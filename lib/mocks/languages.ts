import type { GrammarEntry, VocabEntry } from "@/lib/types/languages";
import { addDays, startOfDay, toISODate } from "@/lib/utils";

const today = startOfDay(new Date());
const iso = (d: number) => toISODate(addDays(today, -d));

export const MOCK_VOCAB: VocabEntry[] = [
  {
    id: "v-en-1",
    language: "en",
    word: "Cumbersome",
    translation: "Encombrant, lourd",
    example: "The instructions were cumbersome to follow.",
    tags: ["adjectif", "C1"],
    dateLearned: iso(0),
  },
  {
    id: "v-en-2",
    language: "en",
    word: "Overhaul",
    translation: "Refonte, remettre à neuf",
    example: "We need to overhaul the entire system.",
    tags: ["verbe", "tech"],
    dateLearned: iso(1),
  },
  {
    id: "v-en-3",
    language: "en",
    word: "To dwell on",
    translation: "S'attarder sur",
    example: "Don't dwell on past mistakes.",
    tags: ["phrasal"],
    dateLearned: iso(2),
  },
  {
    id: "v-en-4",
    language: "en",
    word: "Bleak",
    translation: "Morne, sombre",
    example: "The future looked bleak.",
    tags: ["adjectif"],
    dateLearned: iso(3),
  },
  {
    id: "v-en-5",
    language: "en",
    word: "Acumen",
    translation: "Perspicacité, flair",
    example: "Business acumen is critical for founders.",
    tags: ["nom", "C2"],
    dateLearned: iso(5),
  },
  {
    id: "v-en-6",
    language: "en",
    word: "To unwind",
    translation: "Se détendre",
    example: "I like to unwind with a book.",
    tags: ["phrasal"],
    dateLearned: iso(7),
  },
  {
    id: "v-es-1",
    language: "es",
    word: "Madrugar",
    translation: "Se lever tôt",
    example: "Me gusta madrugar los domingos.",
    tags: ["verbe"],
    dateLearned: iso(0),
  },
  {
    id: "v-es-2",
    language: "es",
    word: "Apañárselas",
    translation: "Se débrouiller",
    example: "Me las apaño solo, gracias.",
    tags: ["familier", "réflexif"],
    dateLearned: iso(1),
  },
  {
    id: "v-es-3",
    language: "es",
    word: "Atajo",
    translation: "Raccourci",
    example: "Cogí un atajo por el parque.",
    tags: ["nom"],
    dateLearned: iso(2),
  },
  {
    id: "v-es-4",
    language: "es",
    word: "Caber",
    translation: "Tenir (dans un espace)",
    example: "No cabemos todos en el coche.",
    tags: ["verbe irrég."],
    dateLearned: iso(4),
  },
  {
    id: "v-es-5",
    language: "es",
    word: "Tener ganas de",
    translation: "Avoir envie de",
    example: "Tengo ganas de viajar.",
    tags: ["expression"],
    dateLearned: iso(6),
  },
  {
    id: "v-es-6",
    language: "es",
    word: "Empalagar",
    translation: "Écœurer (par excès de sucre)",
    example: "Este postre empalaga.",
    tags: ["verbe", "registre"],
    dateLearned: iso(9),
  },
];

export const MOCK_GRAMMAR: GrammarEntry[] = [
  {
    id: "g-en-1",
    language: "en",
    title: "Past perfect vs simple past",
    summary:
      "Past perfect (had + p.p.) marks an action ANTÉRIEURE à une autre action passée. Simple past = action ponctuelle au passé.",
    example: "When I arrived, she had already left.",
    dateLearned: iso(1),
  },
  {
    id: "g-en-2",
    language: "en",
    title: "Whose vs of which",
    summary:
      "« Whose » s'utilise pour personnes ET pour objets (style soutenu). « Of which » réservé aux objets, plus formel.",
    example: "The company whose CEO resigned…",
    dateLearned: iso(3),
  },
  {
    id: "g-es-1",
    language: "es",
    title: "Subjonctif après ojalá",
    summary:
      "Ojalá + subjonctif présent = espoir réalisable. Ojalá + subj. imparfait = espoir peu probable.",
    example: "Ojalá llueva mañana / Ojalá lloviera ahora.",
    dateLearned: iso(2),
  },
  {
    id: "g-es-2",
    language: "es",
    title: "Por vs Para",
    summary:
      "Por = cause / moyen / durée. Para = but / destination / échéance.",
    example: "Lo hago por ti (cause) — Es para ti (destinataire)",
    dateLearned: iso(5),
  },
  {
    id: "g-es-3",
    language: "es",
    title: "Pretérito indefinido vs imperfecto",
    summary:
      "Indefinido = action ponctuelle terminée. Imperfecto = action en cours, habituelle, description.",
    example: "Ayer fui al gym (ponctuel) — Antes iba todos los días (habituel)",
    dateLearned: iso(8),
  },
];
