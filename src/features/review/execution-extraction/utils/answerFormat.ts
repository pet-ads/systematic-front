export function formatLabel(label: string): string {
  const regex = /^Label\(name:\s(.+?),\svalue:\s(\d+)\)$/;
  const match = label.match(regex);
  if (!match) {
    throw new Error("String não está no formato esperado");
  }
  const [, name, value] = match;
  return `${name}: ${value}`;
}

export function formatAnswer(answer: string | string[] | null): string[] {
  if (!answer) return [];
  if (Array.isArray(answer)) return answer;
  return answer
    .replace(/^\[|\]$/g, "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function parseLabel(label: string): { name: string; value: number } | null {
  const match = label.match(/^(.+):\s*(\d+)$/);
  return match ? { name: match[1].trim(), value: Number(match[2]) } : null;
}