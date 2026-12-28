import robots from "@/app/robots";
import { describe, expect, it } from "vitest";

describe("robots", () => {
  const config = robots();

  it("should allow all crawlers to access /", () => {
    const rule = config.rules;
    const mainRule = Array.isArray(rule) ? rule[0] : rule;
    expect(mainRule.userAgent).toBe("*");
    expect(mainRule.allow).toBe("/");
  });

  it("should disallow protected routes from crawling", () => {
    const rule = config.rules;
    const mainRule = Array.isArray(rule) ? rule[0] : rule;
    const disallowed = Array.isArray(mainRule.disallow) ? mainRule.disallow : [mainRule.disallow];
    expect(disallowed).toContain("/dashboard");
    expect(disallowed).toContain("/sign-in");
    expect(disallowed).toContain("/sign-up");
    expect(disallowed).toContain("/checkout/");
    expect(disallowed).toContain("/order/");
    expect(disallowed).toContain("/api/");
  });

  it("should reference the sitemap URL", () => {
    expect(config.sitemap).toBe("https://localepack.app/sitemap.xml");
  });
});
