// DYSER GUARDIAN — free, rules-only observer.
// It never blocks, edits, warns, or bans users. It only records clear spam signals for review.

type GuardianContentType = "post" | "comment";
type GuardianClient = { from: (table: string) => any };

type GuardianInput = {
  contentType: GuardianContentType;
  contentId: number;
  authorId: string;
  authorName: string;
  text: string;
};

type ProfanityLanguage = "en" | "ru" | "el" | "es" | "fr" | "de" | "pt" | "it" | "pl" | "tr";

// Conservative word-level dictionary. Matches are review signals only; no automatic penalties.
const PROFANITY_PATTERNS: Array<{ language: ProfanityLanguage; pattern: RegExp }> = [
  { language: "en", pattern: /(?<![\p{L}\p{N}])(?:fuck(?:er|ers|ing|ed|s)?|shit(?:ty|s)?|bitch(?:es)?|asshole(?:s)?|bastard(?:s)?|motherfucker(?:s)?|cunt(?:s)?|dickhead(?:s)?)(?![\p{L}\p{N}])/iu },
  // Russian: include common inflections and spellings such as блять, нихуя, нахуя and ё/е variants.
  // Russian words are matched as tokens after normalization; punctuation and repeated whitespace are allowed between compounds.
  { language: "ru", pattern: /(?:^|[^\\p{L}\\p{N}])(?:бля\\p{L}*|сука|суки|сучар\\p{L}*|хуй\\p{L}*|ху[еяию]\\p{L}*|ни[\\s\\p{P}]*ху[яею]|на[\\s\\p{P}]*ху[яею]|оху\\p{L}*|поху\\p{L}*|пизд\\p{L}*|еб\\p{L}*|говн\\p{L}*|муда\\p{L}*к\\p{L}*|долбо[е]б\\p{L}*|мраз\\p{L}*|гандон\\p{L}*|залуп\\p{L}*|хер\\p{L}*)(?=$|[^\\p{L}\\p{N}])/iu },
  { language: "el", pattern: /(?<![\p{L}\p{N}])(?:γαμ\p{L}*|σκατ\p{L}*|μαλακ\p{L}*|πουτσ\p{L}*|μουν\p{L}*|αρχιδ\p{L}*|κωλ\p{L}*|παπαρ\p{L}*)(?![\p{L}\p{N}])/iu },
  { language: "es", pattern: /(?<![\p{L}\p{N}])(?:mierda|joder|putas?|coño|cabr[oó]nes?|gilipollas|pendejos?|chingar\p{L}*)(?![\p{L}\p{N}])/iu },
  { language: "fr", pattern: /(?<![\p{L}\p{N}])(?:putain|merde|connards?|connasses?|salopes?|encul[eé](?:e|s|es)?|bordel|foutre)(?![\p{L}\p{N}])/iu },
  { language: "de", pattern: /(?<![\p{L}\p{N}])(?:schei(?:ß|ss)e|arschlöcher?|fick(?:en|t|e|st)?|hurensöhne?|wichser|fotze)(?![\p{L}\p{N}])/iu },
  { language: "pt", pattern: /(?<![\p{L}\p{N}])(?:porra|merda|caralho|foda(?:-se)?|putas?|cuz[aã]o|filho\s+da\s+puta)(?![\p{L}\p{N}])/iu },
  { language: "it", pattern: /(?<![\p{L}\p{N}])(?:cazzo|merda|stronz[oaie]?|puttane?|vaffanculo|figlio\s+di\s+puttana)(?![\p{L}\p{N}])/iu },
  { language: "pl", pattern: /(?<![\p{L}\p{N}])(?:kurw\p{L}*|chuj\p{L}*|pierd\p{L}*|jeb\p{L}*|skurwysyn\p{L}*|g[oó]wno)(?![\p{L}\p{N}])/iu },
  { language: "tr", pattern: /(?<![\p{L}\p{N}])(?:amk|amına|siktir|orospu|piç|bok)(?![\p{L}\p{N}])/iu },
];

function normalizeGuardianText(value: string): string {
  // NFKC normalizes compatibility characters; folding ё to е catches common Russian spelling variants.
  return value.normalize("NFKC").replace(/ё/giu, "е");
}

function detectProfanityLanguages(value: string): ProfanityLanguage[] {
  const normalized = normalizeGuardianText(value);
  return PROFANITY_PATTERNS
    .filter(({ pattern }) => pattern.test(normalized))
    .map(({ language }) => language);
}

function detectSignals(value: string): { reasons: string[]; severity: "low" | "medium" } {
  const text = normalizeGuardianText(value);
  const reasons: string[] = [];

  const profanityLanguages = detectProfanityLanguages(text);
  for (const language of profanityLanguages) reasons.push("profanity_detected_" + language);

  const urls = text.match(/https?:\/\/|www\./gi) || [];
  if (urls.length >= 4) reasons.push("many_links");

  if (/(.)\1{11,}/u.test(text)) reasons.push("repeated_characters");

  const words = text.toLocaleLowerCase().match(/[\p{L}\p{N}]{2,}/gu) || [];
  let repeatedWordRun = 1;
  for (let i = 1; i < words.length; i++) {
    repeatedWordRun = words[i] === words[i - 1] ? repeatedWordRun + 1 : 1;
    if (repeatedWordRun >= 6) {
      reasons.push("repeated_word");
      break;
    }
  }

  const lines = text.split(/\r?\n/).map((line) => line.trim().toLocaleLowerCase()).filter((line) => line.length >= 12);
  const lineCounts = new Map<string, number>();
  for (const line of lines) {
    const count = (lineCounts.get(line) || 0) + 1;
    lineCounts.set(line, count);
    if (count >= 3) {
      reasons.push("repeated_lines");
      break;
    }
  }

  const letters = text.match(/[\p{L}]/gu) || [];
  const uppercase = text.match(/[\p{Lu}]/gu) || [];
  if (letters.length >= 40 && uppercase.length / letters.length >= 0.85) {
    reasons.push("excessive_caps");
  }

  const uniqueReasons = [...new Set(reasons)];
  return {
    reasons: uniqueReasons,
    severity: uniqueReasons.includes("many_links") && urls.length >= 6 ||
      uniqueReasons.includes("repeated_lines") ? "medium" : "low",
  };
}

export async function observeWithGuardian(client: GuardianClient, input: GuardianInput): Promise<void> {
  const result = detectSignals(input.text);
  if (result.reasons.length === 0) return;

  try {
    const { error } = await client.from("guardian_review_queue").upsert({
      content_type: input.contentType,
      content_id: input.contentId,
      author_id: input.authorId,
      author_name: input.authorName.slice(0, 40),
      content_excerpt: input.text.slice(0, 500),
      reasons: result.reasons,
      severity: result.severity,
      status: "pending",
    }, { onConflict: "content_type,content_id" });

    if (error) {
      console.error("DYSER GUARDIAN could not save a review flag:", error.message);
    }
  } catch (error) {
    // Guardian must never interrupt a normal post/comment if its review log is unavailable.
    console.error("DYSER GUARDIAN observer failed:", error);
  }
}
