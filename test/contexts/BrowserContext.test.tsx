// @vitest-environment jsdom
import { BrowserProvider, useBrowser } from "@/contexts/BrowserContext";
import { browserConfigs, defaultBrowserConfig } from "@/lib/browserConfig";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

function ConsumerDisplay() {
  const browser = useBrowser();
  return (
    <div>
      <span data-testid="id">{browser.id}</span>
      <span data-testid="name">{browser.name}</span>
      <span data-testid="path">{browser.path}</span>
    </div>
  );
}

describe("BrowserContext", () => {
  it("should provide defaultBrowserConfig when no provider wraps the consumer", () => {
    render(<ConsumerDisplay />);
    expect(screen.getByTestId("id").textContent).toBe(defaultBrowserConfig.id);
    expect(screen.getByTestId("name").textContent).toBe(defaultBrowserConfig.name);
  });

  it("should provide the given config to children via BrowserProvider", () => {
    const firefoxConfig = browserConfigs.firefox;
    render(
      <BrowserProvider config={firefoxConfig}>
        <ConsumerDisplay />
      </BrowserProvider>,
    );
    expect(screen.getByTestId("id").textContent).toBe("firefox");
    expect(screen.getByTestId("name").textContent).toBe("Firefox");
    expect(screen.getByTestId("path").textContent).toBe("/firefox");
  });

  it("should allow switching provider config and re-render children", () => {
    const { rerender } = render(
      <BrowserProvider config={browserConfigs.chrome}>
        <ConsumerDisplay />
      </BrowserProvider>,
    );
    expect(screen.getByTestId("id").textContent).toBe("chrome");

    rerender(
      <BrowserProvider config={browserConfigs.safari}>
        <ConsumerDisplay />
      </BrowserProvider>,
    );
    expect(screen.getByTestId("id").textContent).toBe("safari");
    expect(screen.getByTestId("name").textContent).toBe("Safari");
  });
});
