import type { LoadBucket } from "@/lib/logic/workout-load";

export type CarbRecommendation = {
  bucket: LoadBucket;
  label: string;
  hint: string;
};

export function carbRecommendation(bucket: LoadBucket): CarbRecommendation {
  if (bucket === "high") {
    return {
      bucket,
      label: "+ Glucides",
      hint: "Charge élevée cette semaine — privilégie les repas high-carb",
    };
  }
  if (bucket === "low") {
    return {
      bucket,
      label: "− Glucides",
      hint: "Charge faible — réduis les portions de féculents",
    };
  }
  return {
    bucket,
    label: "Équilibré",
    hint: "Charge dans la cible — maintiens ta routine",
  };
}
