import { generateFaqSchema } from "@/lib/seo/faq";
import { describe, expect, it } from "vitest";

describe("generateFaqSchema", () => {
  it("returns valid FAQPage JSON-LD structure", () => {
    const result = generateFaqSchema([{ question: "Q1?", answer: "A1." }]);
    expect(result["@context"]).toBe("https://schema.org");
    expect(result["@type"]).toBe("FAQPage");
  });

  it("maps question/answer pairs to mainEntity Question items", () => {
    const faqs = [
      { question: "What is LocalePack?", answer: "A translation service." },
      { question: "How much does it cost?", answer: "Depends on tokens." },
    ];
    const result = generateFaqSchema(faqs);

    expect(result.mainEntity).toHaveLength(2);
    expect(result.mainEntity[0]["@type"]).toBe("Question");
    expect(result.mainEntity[0].name).toBe("What is LocalePack?");
    expect(result.mainEntity[0].acceptedAnswer["@type"]).toBe("Answer");
    expect(result.mainEntity[0].acceptedAnswer.text).toBe("A translation service.");
    expect(result.mainEntity[1].name).toBe("How much does it cost?");
  });

  it("returns empty mainEntity for empty input", () => {
    const result = generateFaqSchema([]);
    expect(result.mainEntity).toEqual([]);
    expect(result["@type"]).toBe("FAQPage");
  });

  it("preserves HTML in answer text", () => {
    const result = generateFaqSchema([
      { question: "Q?", answer: "<p>Rich <strong>answer</strong></p>" },
    ]);
    expect(result.mainEntity[0].acceptedAnswer.text).toBe("<p>Rich <strong>answer</strong></p>");
  });
});
