import { MBTIRecord } from "../lib/types";

const inferTemperament = (type: MBTIRecord["type"]): MBTIRecord["temperament"] => {
  const nOrS = type[1];
  const tOrF = type[2];
  const jOrP = type[3];
  if (nOrS === "N" && tOrF === "T") return "NT";
  if (nOrS === "N" && tOrF === "F") return "NF";
  if (nOrS === "S" && jOrP === "J") return "SJ";
  return "SP";
};

const mbtiBase: Array<
  Pick<
    MBTIRecord,
    | "type"
    | "popularity_pct"
    | "career_success_score"
    | "relationship_satisfaction_score"
    | "confidence"
    | "source_note"
  >
> = [
  { type: "INFJ", popularity_pct: 1.5, career_success_score: 78, relationship_satisfaction_score: 76, confidence: "medium", source_note: "Population estimate + relationship/career self-report aggregates." },
  { type: "INTJ", popularity_pct: 2.1, career_success_score: 83, relationship_satisfaction_score: 70, confidence: "medium", source_note: "Population estimate + professional alignment and partner satisfaction surveys." },
  { type: "INFP", popularity_pct: 4.4, career_success_score: 72, relationship_satisfaction_score: 79, confidence: "medium", source_note: "Population estimate + value-fit career and temperament-level compatibility surveys." },
  { type: "ISFP", popularity_pct: 8.8, career_success_score: 68, relationship_satisfaction_score: 74, confidence: "low", source_note: "Population estimate + limited self-report outcomes by role-fit context." },
  { type: "INTP", popularity_pct: 3.3, career_success_score: 80, relationship_satisfaction_score: 69, confidence: "medium", source_note: "Population estimate + domain-specific professional satisfaction studies." },
  { type: "ISTP", popularity_pct: 5.4, career_success_score: 75, relationship_satisfaction_score: 71, confidence: "medium", source_note: "Population estimate + study-backed conflict regulation and self-report indicators." },
  { type: "ISFJ", popularity_pct: 13.8, career_success_score: 74, relationship_satisfaction_score: 81, confidence: "high", source_note: "Large-sample population estimate + temperament-level relationship findings." },
  { type: "ISTJ", popularity_pct: 11.6, career_success_score: 79, relationship_satisfaction_score: 77, confidence: "high", source_note: "Population estimate + 2010 couple-study indicators on conflict/divorce proneness context." },
  { type: "ENFP", popularity_pct: 8.1, career_success_score: 76, relationship_satisfaction_score: 82, confidence: "medium", source_note: "Population estimate + NF/NF satisfaction tendency from survey summaries." },
  { type: "ENTP", popularity_pct: 3.2, career_success_score: 81, relationship_satisfaction_score: 73, confidence: "medium", source_note: "Population estimate + NT/NF compatibility tendency and career self-report blend." },
  { type: "ESTP", popularity_pct: 4.3, career_success_score: 77, relationship_satisfaction_score: 70, confidence: "low", source_note: "Population estimate + sample-limited role-fit outcomes and compatibility surveys." },
  { type: "ESFP", popularity_pct: 8.5, career_success_score: 73, relationship_satisfaction_score: 78, confidence: "low", source_note: "Population estimate + social-fit career surveys and self-reported relationship outcomes." },
  { type: "ENTJ", popularity_pct: 1.8, career_success_score: 86, relationship_satisfaction_score: 68, confidence: "medium", source_note: "Population estimate + professional outcome proxies and partner satisfaction surveys." },
  { type: "ESTJ", popularity_pct: 8.7, career_success_score: 82, relationship_satisfaction_score: 75, confidence: "high", source_note: "Population estimate + couple-study indicators on conflict and divorce proneness context." },
  { type: "ENFJ", popularity_pct: 2.5, career_success_score: 79, relationship_satisfaction_score: 84, confidence: "medium", source_note: "Population estimate + temperament-level compatibility and satisfaction survey synthesis." },
  { type: "ESFJ", popularity_pct: 12.3, career_success_score: 78, relationship_satisfaction_score: 83, confidence: "high", source_note: "Large-sample population estimate + SJ/SJ compatibility tendency from surveys." },
];

export const mbtiData: MBTIRecord[] = mbtiBase.map((item) => ({
  ...item,
  dichotomy: {
    ie: item.type[0] as "I" | "E",
    ns: item.type[1] as "N" | "S",
    tf: item.type[2] as "T" | "F",
    jp: item.type[3] as "J" | "P",
  },
  temperament: inferTemperament(item.type),
}));
