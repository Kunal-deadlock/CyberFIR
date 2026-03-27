const highKeywords = ["money", "bank", "lost", "hacked", "stolen", "drain"];
const mediumKeywords = ["phishing", "spam", "threat", "scam", "fake"];

export function detectUrgency(description = "") {
  const text = description.toLowerCase();
  if (highKeywords.some((word) => text.includes(word))) return "HIGH";
  if (mediumKeywords.some((word) => text.includes(word))) return "MEDIUM";
  return "LOW";
}
