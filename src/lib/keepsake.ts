import type { FamilyMember, FamilyStory } from "./types";

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Generates a self-contained, print-ready, XSS-safe bilingual HTML keepsake
 * card for a preserved family story (zero external JS, ₹0 forever).
 */
export function buildStoryKeepsakeHtml(
  story: FamilyStory,
  member?: FamilyMember,
  languageLabel?: string
): string {
  const dateLabel = new Date(story.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
  const accent = member?.accentHex && /^#[0-9a-fA-F]{6}$/.test(member.accentHex)
    ? member.accentHex
    : "#C8552E";

  const safeTitle = escapeHtml(story.title);
  const safeNarrator = escapeHtml(
    member ? `${member.name} · ${member.relation}${member.city ? `, ${member.city}` : ""}` : "Family Storyteller"
  );
  const safeLang = escapeHtml(languageLabel || story.language);
  const safeOrig = escapeHtml(story.originalText);
  const safeEng = escapeHtml(story.englishText);
  const safeDate = escapeHtml(dateLabel);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${safeTitle} — GharCall Keepsake</title>
<style>
  @page { size: A5 portrait; margin: 14mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    min-height: 100vh;
    background: #FAF6F0;
    color: #1F1916;
    font-family: Georgia, "Times New Roman", "Noto Sans Devanagari", "Noto Sans Telugu", "Noto Sans Tamil", "Noto Sans Kannada", serif;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 32px 18px;
  }
  .card {
    max-width: 620px;
    width: 100%;
    background: #FFFFFF;
    border: 1px solid #E6DAC9;
    border-radius: 28px;
    padding: 40px 36px;
    box-shadow: 0 24px 60px -30px rgba(31, 25, 22, 0.22);
    position: relative;
  }
  .ribbon {
    width: 56px;
    height: 4px;
    border-radius: 99px;
    background: ${accent};
    margin-bottom: 18px;
  }
  .meta {
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 11px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #8A7C71;
    margin: 0 0 10px;
  }
  h1 {
    font-size: 32px;
    line-height: 1.15;
    margin: 0 0 8px;
    color: #1F1916;
  }
  .narrator {
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 13px;
    color: #5F534B;
    margin: 0 0 28px;
  }
  .quote {
    background: #FAF6F0;
    border-left: 4px solid ${accent};
    border-radius: 16px;
    padding: 20px 22px;
    font-size: 19px;
    line-height: 1.7;
    margin: 0 0 20px;
    white-space: pre-wrap;
  }
  .translation {
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 14px;
    line-height: 1.65;
    color: #4A403A;
    margin: 0 0 28px;
    white-space: pre-wrap;
  }
  .footer {
    border-top: 1px solid #EDE2D3;
    padding-top: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 11px;
    color: #8A7C71;
  }
  @media print {
    body { background: #FFFFFF; padding: 0; }
    .card { box-shadow: none; border-radius: 0; border: 1px solid #D8C8B3; }
  }
</style>
</head>
<body>
  <article class="card">
    <div class="ribbon"></div>
    <p class="meta">Family Story Keepsake · ${safeLang}</p>
    <h1>${safeTitle}</h1>
    <p class="narrator">${safeNarrator} · Preserved ${safeDate}</p>
    <blockquote class="quote">${safeOrig}</blockquote>
    <p class="translation">${safeEng}</p>
    <div class="footer">
      <span><strong>GharCall</strong> · Never miss a call home</span>
      <span>Print or save as PDF to share with family</span>
    </div>
  </article>
</body>
</html>
`;
}

export function downloadStoryKeepsake(
  story: FamilyStory,
  member?: FamilyMember,
  languageLabel?: string
): void {
  const html = buildStoryKeepsakeHtml(story, member, languageLabel);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const slug = story.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "story";
  a.href = url;
  a.download = `gharcall-keepsake-${slug}.html`;
  a.click();
  URL.revokeObjectURL(url);
}
