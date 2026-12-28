// @vitest-environment jsdom
import React from "react";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Suppress console.error output from ErrorBoundary.componentDidCatch
beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

function ThrowingChild({ message }: { message: string }): React.JSX.Element {
  throw new Error(message);
}

function GoodChild() {
  return <div>All good</div>;
}

describe("ErrorBoundary", () => {
  it("should render children when no error occurs", () => {
    render(
      <ErrorBoundary>
        <GoodChild />
      </ErrorBoundary>,
    );
    expect(screen.getByText("All good")).toBeDefined();
  });

  it("should render default fallback UI when a child throws", () => {
    render(
      <ErrorBoundary>
        <ThrowingChild message="test crash" />
      </ErrorBoundary>,
    );
    expect(screen.getByText("Something went wrong")).toBeDefined();
    expect(screen.getByText(/An unexpected error occurred/)).toBeDefined();
    expect(screen.getByText("Refresh Page")).toBeDefined();
    expect(screen.getByText("Try Again")).toBeDefined();
  });

  it("should render custom fallback when provided", () => {
    render(
      <ErrorBoundary fallback={<div>Custom error view</div>}>
        <ThrowingChild message="test crash" />
      </ErrorBoundary>,
    );
    expect(screen.getByText("Custom error view")).toBeDefined();
    expect(screen.queryByText("Something went wrong")).toBeNull();
  });

  it("should show error details in development mode", () => {
    vi.stubEnv("NODE_ENV", "development");

    render(
      <ErrorBoundary>
        <ThrowingChild message="detailed crash info" />
      </ErrorBoundary>,
    );
    expect(screen.getByText("detailed crash info")).toBeDefined();
    expect(screen.getByText("Error details:")).toBeDefined();

    vi.unstubAllEnvs();
  });

  it("should recover when 'Try Again' is clicked and children no longer throw", () => {
    let shouldThrow = true;

    function ConditionalChild() {
      if (shouldThrow) throw new Error("boom");
      return <div>Recovered</div>;
    }

    render(
      <ErrorBoundary>
        <ConditionalChild />
      </ErrorBoundary>,
    );
    expect(screen.getByText("Something went wrong")).toBeDefined();

    // Stop throwing before clicking reset
    shouldThrow = false;
    fireEvent.click(screen.getByText("Try Again"));

    expect(screen.getByText("Recovered")).toBeDefined();
    expect(screen.queryByText("Something went wrong")).toBeNull();
  });
});
