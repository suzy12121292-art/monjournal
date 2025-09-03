export function moodToEmoji(mood: number): string {
  const roundedMood = Math.round(mood);
  if (roundedMood <= 1) return "😭";   // Très triste
  if (roundedMood <= 3) return "😢";   // Triste
  if (roundedMood === 4) return "😐";  // Un peu neutre
  if (roundedMood === 5) return "😶";  // Neutre
  if (roundedMood === 6) return "🙂";  // Légèrement content
  if (roundedMood === 7) return "😄";  // Content
  if (roundedMood === 8) return "😃";  // Très content
  if (roundedMood === 9) return "🤩";  // Excité / Heureux
  if (roundedMood === 10) return "🥳"; // Euphorique
  return "😶"; // valeur par défaut
}

export function moodToRange(emoji: string): { min: number; max: number } {
  switch (emoji) {
    case "😭": return { min: 0, max: 1 };
    case "😢": return { min: 2, max: 3 };
    case "😐": return { min: 4, max: 4 };
    case "😶": return { min: 5, max: 5 };
    case "🙂": return { min: 6, max: 6 };
    case "😄": return { min: 7, max: 7 };
    case "😃": return { min: 8, max: 8 };
    case "🤩": return { min: 9, max: 9 };
    case "🥳": return { min: 10, max: 10 };
    default: return { min: 1, max: 10 };
  }
}

export const moodFilters = [
  { emoji: "😭", label: "Très triste", range: "0-1" },
  { emoji: "😢", label: "Triste", range: "2-3" },
  { emoji: "😐", label: "Un peu neutre", range: "4" },
  { emoji: "😶", label: "Neutre", range: "5" },
  { emoji: "🙂", label: "Légèrement content", range: "6" },
  { emoji: "😄", label: "Content", range: "7" },
  { emoji: "😃", label: "Très content", range: "8" },
  { emoji: "🤩", label: "Excité / Heureux", range: "9" },
  { emoji: "🥳", label: "Euphorique", range: "10" },
];
