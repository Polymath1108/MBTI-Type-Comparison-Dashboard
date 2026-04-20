export type MBTITypeCode =
  | "INFJ"
  | "INTJ"
  | "INFP"
  | "ISFP"
  | "INTP"
  | "ISTP"
  | "ISFJ"
  | "ISTJ"
  | "ENFP"
  | "ENTP"
  | "ESTP"
  | "ESFP"
  | "ENTJ"
  | "ESTJ"
  | "ENFJ"
  | "ESFJ";

export type ConfidenceLevel = "high" | "medium" | "low";
export type Temperament = "NT" | "NF" | "SJ" | "SP";
export type MetricKey = "popularity_pct" | "career_success_score" | "relationship_satisfaction_score";
export type ViewMetric = "population" | "career" | "relationships";
export type SortDir = "asc" | "desc";

export interface MBTIRecord {
  type: MBTITypeCode;
  dichotomy: {
    ie: "I" | "E";
    ns: "N" | "S";
    tf: "T" | "F";
    jp: "J" | "P";
  };
  temperament: Temperament;
  popularity_pct: number;
  career_success_score: number;
  relationship_satisfaction_score: number;
  confidence: ConfidenceLevel;
  source_note: string;
}
