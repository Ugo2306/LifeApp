export type LanguageCode = "en" | "es";

export const LANGUAGE_LABEL: Record<LanguageCode, string> = {
  en: "Anglais",
  es: "Espagnol",
};

export const LANGUAGE_FLAG: Record<LanguageCode, string> = {
  en: "🇬🇧",
  es: "🇪🇸",
};

export const LANGUAGE_COLOR: Record<LanguageCode, string> = {
  en: "#5C8FB8",
  es: "#E08A5F",
};

export type VocabEntry = {
  id: string;
  language: LanguageCode;
  word: string;
  translation: string;
  example?: string;
  tags?: string[];
  dateLearned: string;
};

export type GrammarEntry = {
  id: string;
  language: LanguageCode;
  title: string;
  summary: string;
  example?: string;
  dateLearned: string;
};
