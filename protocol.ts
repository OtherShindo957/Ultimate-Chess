interface MatchRules {
  minutes: number;
  limit: number;
  prep: number;
  speed: number;
  seed: number;
}
function validRules(input: unknown): input is MatchRules {
  if (!input || typeof input !== "object") return false;
  const limits: Record<keyof MatchRules, [number, number]> = {
    minutes: [0, 180],
    limit: [1, 12],
    prep: [5, 300],
    speed: [25, 300],
    seed: [0, 99999999],
  };
  return (Object.keys(limits) as (keyof MatchRules)[]).every((key) => {
    const v = (input as MatchRules)[key];
    return Number.isInteger(v) && v >= limits[key][0] && v <= limits[key][1];
  });
}
function bounded(v: unknown): number {
  return typeof v === "number" && Number.isInteger(v) && v >= 100 && v <= 5000
    ? v
    : 100;
}
function validClocks(a: unknown): a is [number, number] {
  return (
    Array.isArray(a) &&
    a.length === 2 &&
    a.every((n) => Number.isFinite(n) && Math.abs(n) < 20000)
  );
}
