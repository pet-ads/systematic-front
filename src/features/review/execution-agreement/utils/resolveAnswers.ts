export interface ReviewerAnswer<T> {
  reviewerId: string;
  reviewerName: string;
  value: T | null | undefined;
}

const hasValue = <T,>(a: ReviewerAnswer<T>): a is ReviewerAnswer<T> & { value: T } =>
  a.value !== null && a.value !== undefined && a.value !== "" &&
  !(Array.isArray(a.value) && a.value.length === 0);

export function resolveSingleChoice<T>(
  answers: ReviewerAnswer<T>[],
  keyOf: (value: T) => string | number = (v) => String(v),
): { candidates: T[]; locked: boolean } {
  const seen = new Map<string | number, T>();
  answers.filter(hasValue).forEach(({ value }) => {
    const key = keyOf(value);
    if (!seen.has(key)) seen.set(key, value);
  });
  const candidates = Array.from(seen.values());
  return { candidates, locked: candidates.length === 1 };
}

export function resolveNumberRange(
  answers: ReviewerAnswer<number>[],
): { min: number; max: number; locked: boolean } | null {
  const values = answers.filter(hasValue).map((a) => Number(a.value));
  if (values.length === 0) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  return { min, max, locked: min === max };
}

export function resolveMultiple(
  answers: ReviewerAnswer<string[]>[],
  mode: "union" | "intersection",
  optionOrder: string[],
): string[] {
  const sets = answers.filter(hasValue).map((a) => new Set(a.value));
  if (sets.length === 0) return [];
  return optionOrder.filter((option) =>
    mode === "union"
      ? sets.some((s) => s.has(option))
      : sets.every((s) => s.has(option)),
  );
}

export function listTextualAnswers(answers: ReviewerAnswer<string>[]) {
  return answers.filter(hasValue);
}