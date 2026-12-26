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

function detectSignals(value: string): { reasons: string[]; severity: "low" | "medium" } {
  const text = value.normalize("NFKC");
  const reasons: string[] = [];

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
