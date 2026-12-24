const fields = [
  ["email", /[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi],
  ["link", /https?:\/\/[^\s]+[\w/#=-]/gi],
  ["room", /\b(?:room|rm\.?)\s*[a-z]?\d+[a-z]?\b/gi],
  [
    "date",
    /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+\d{1,2}\b/gi,
  ],
  [
    "time",
    /\b(?:\d{1,2}(?::\d\d)?\s*(?:[ap]\.?m\.?)?\s*(?:-|–|—|to)\s*)?\d{1,2}(?::\d\d)?\s*[ap]\.?m\b/gi,
  ],
];
function key(field, value) {
  if (field === "link") return value;
  const text = value.toLowerCase();
  if (field === "email") return text;
  if (field === "date") return text.slice(0, 3) + Number(text.match(/\d+/)[0]);
  if (field === "room") return text.replace(/^(room|rm)\.?\s*/, "");
  return text
    .replace(/[.\s]/g, "")
    .replace(/:00/g, "")
    .replace(/to|–|—/g, "-");
}
export function compare(source, caption) {
  const findings = [];
  let count = 0;
  for (const [field, pattern] of fields) {
    const facts = [...new Set(source.match(pattern))];
    const existing = caption.match(pattern) || [];
    count += facts.length;
    for (const fact of facts) {
      if (existing.some((item) => key(field, item) === key(field, fact)))
        continue;
      const ambiguous = facts.length > 1 || existing.length > 1;
      const current = existing.join(", ");
      const line = source
        .split("\n")
        .find((row) => row.includes(fact))
        .trim();
      const addition =
        field === "email" &&
        /^(access requests|accessibility|contact|rsvp)\s*:/i.test(line) &&
        line.endsWith(fact)
          ? line
          : fact;
      findings.push({
        field,
        fact,
        current,
        ambiguous,
        updated: current
          ? caption.replace(current, () => fact)
          : caption.trimEnd() + "\n" + addition,
      });
    }
  }
  return { findings, count };
}
