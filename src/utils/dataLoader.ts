import Papa from 'papaparse';

export interface SurveyRow {
  SurveyInstitution: string;
  Weights: string;
  gender: string;
  AgeGroup1: string;
  [key: string]: string;
}

const LIKERT_MAP: Record<string, number> = {
  'Strongly disagree': 1,
  'Somewhat disagree': 2,
  'Neutral': 3,
  'Somewhat agree': 4,
  'Strongly agree': 5,
};

export const MISSING = 'Seen but not answered';

let cachedData: SurveyRow[] | null = null;

export async function loadSurveyData(): Promise<SurveyRow[]> {
  if (cachedData) return cachedData;
  return new Promise((resolve, reject) => {
    Papa.parse(`${process.env.PUBLIC_URL}/data/t4_survey_data.csv`, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        cachedData = results.data as SurveyRow[];
        resolve(cachedData);
      },
      error: reject,
    });
  });
}

export function getLikertValue(val: string): number | null {
  if (val === MISSING || val === '' || val === undefined) return null;
  return LIKERT_MAP[val] ?? null;
}

export interface LikertCounts {
  stronglyDisagree: number;
  somewhatDisagree: number;
  neutral: number;
  somewhatAgree: number;
  stronglyAgree: number;
  total: number;
}

export function computeLikertCounts(data: SurveyRow[], variable: string): LikertCounts {
  const counts = {
    stronglyDisagree: 0,
    somewhatDisagree: 0,
    neutral: 0,
    somewhatAgree: 0,
    stronglyAgree: 0,
    total: 0,
  };
  for (const row of data) {
    const val = row[variable];
    if (val === MISSING || val === '' || val === undefined) continue;
    counts.total++;
    if (val === 'Strongly disagree') counts.stronglyDisagree++;
    else if (val === 'Somewhat disagree') counts.somewhatDisagree++;
    else if (val === 'Neutral') counts.neutral++;
    else if (val === 'Somewhat agree') counts.somewhatAgree++;
    else if (val === 'Strongly agree') counts.stronglyAgree++;
  }
  return counts;
}

export function computeMeanStd(
  data: SurveyRow[],
  variable: string
): { mean: number; std: number; n: number } {
  const values: number[] = [];
  for (const row of data) {
    const v = getLikertValue(row[variable]);
    if (v !== null) values.push(v);
  }
  if (values.length === 0) return { mean: 0, std: 0, n: 0 };
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const std = Math.sqrt(
    values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length
  );
  return { mean, std, n: values.length };
}
