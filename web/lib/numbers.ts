// Egyptian-Arabic number words -> digits, done in code so the LLM never has to convert numbers
// (a free model once turned "خمسة واربعين" into 55). Also lists every number that was said,
// so the validator can flag numbers in the form that never appeared in the dictation.

const UNITS: Record<string, number> = {
  "صفر": 0, "واحد": 1, "واحدة": 1, "اتنين": 2, "اثنين": 2, "إتنين": 2, "تلاتة": 3, "تلاته": 3, "ثلاثة": 3, "تلات": 3,
  "اربعة": 4, "أربعة": 4, "اربعه": 4, "أربعه": 4, "اربع": 4, "أربع": 4, "خمسة": 5, "خمسه": 5, "خمس": 5,
  "ستة": 6, "سته": 6, "ست": 6, "سبعة": 7, "سبعه": 7, "سبع": 7, "تمانية": 8, "تمانيه": 8, "ثمانية": 8, "تمن": 8,
  "تسعة": 9, "تسعه": 9, "تسع": 9, "عشرة": 10, "عشره": 10,
  "حداشر": 11, "اتناشر": 12, "إتناشر": 12, "تلتاشر": 13, "اربعتاشر": 14, "أربعتاشر": 14, "خمستاشر": 15,
  "ستاشر": 16, "سبعتاشر": 17, "تمنتاشر": 18, "تسعتاشر": 19,
};
const TENS: Record<string, number> = {
  "عشرين": 20, "تلاتين": 30, "ثلاثين": 30, "اربعين": 40, "أربعين": 40, "خمسين": 50, "ستين": 60,
  "سبعين": 70, "تمانين": 80, "ثمانين": 80, "تسعين": 90,
};
const HUNDREDS: Record<string, number> = {
  "مية": 100, "ميه": 100, "مائة": 100, "ميت": 100, "ميتين": 200, "تلتمية": 300, "ربعمية": 400, "خمسمية": 500,
  "ستمية": 600, "سبعمية": 700, "تمنمية": 800, "تسعمية": 900,
};
const THOUSAND: Record<string, number> = { "ألف": 1000, "الف": 1000, "آلاف": 1000, "ألفين": 2000, "الفين": 2000 };

function wordValue(token: string): { v: number; kind: "unit" | "ten" | "hundred" | "thousand" } | null {
  const t = token.replace(/[.,،؟!:]+$/g, "");
  for (const w of [t, t.startsWith("و") ? t.slice(1) : null]) {
    if (!w) continue;
    if (w in UNITS) return { v: UNITS[w], kind: "unit" };
    if (w in TENS) return { v: TENS[w], kind: "ten" };
    if (w in HUNDREDS) return { v: HUNDREDS[w], kind: "hundred" };
    if (w in THOUSAND) return { v: THOUSAND[w], kind: "thousand" };
  }
  return null;
}

/** Replaces runs of number words with digits: "مية وستين على مية" -> "160 على 100". */
export function normalizeNumbers(text: string): string {
  const tokens = text.split(/(\s+)/); // keep whitespace tokens
  const out: string[] = [];
  let i = 0;
  while (i < tokens.length) {
    const first = wordValue(tokens[i]);
    // "ألف" alone after a drug name is a dose (1000); other single words like "ست" (lady) are ambiguous,
    // so a lone unit word is only converted when it is clearly numeric (not ست/تسع/سبع...).
    if (!first) { out.push(tokens[i]); i++; continue; }
    let total = 0, current = 0, j = i, used = 0, lastWord = i, trailing = "";
    while (j < tokens.length) {
      if (/^\s+$/.test(tokens[j])) { j++; continue; }
      const w = wordValue(tokens[j]);
      if (!w) break;
      if (w.kind === "thousand") { total += (current || 1) * w.v; current = 0; }
      else current += w.v;
      used++; lastWord = j; j++;
      const punct = tokens[lastWord].match(/[.,،؟!:]+$/);
      if (punct) { trailing = punct[0]; break; } // a number never continues past punctuation
    }
    const value = total + current;
    const lone = used === 1 && ["ست", "سبع", "تسع", "خمس", "تمن", "ميت", "تلات"].includes(tokens[i].replace(/^و/, ""));
    if (lone) { out.push(tokens[i]); i++; continue; }
    // keep a leading conjunction "و" ("وخمسة" -> "و5"), but not when و belongs to the word ("واحد")
    const bare = tokens[i].replace(/[.,،؟!:]+$/g, "");
    const hasConj = bare.startsWith("و") && !(bare in UNITS || bare in TENS || bare in HUNDREDS || bare in THOUSAND);
    out.push((hasConj ? "و" : "") + String(value) + trailing);
    i = lastWord + 1;
  }
  return out.join("");
}

/** Every number present in the text, as digits or as words. */
export function numbersIn(text: string): Set<number> {
  const set = new Set<number>();
  for (const m of normalizeNumbers(text).matchAll(/\d+(?:\.\d+)?/g)) set.add(parseFloat(m[0]));
  return set;
}
