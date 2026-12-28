"use client";

import { createContext, useContext, type ReactNode } from "react";
import { defaultBrowserConfig, type BrowserConfig } from "@/lib/browserConfig";

const BrowserContext = createContext<BrowserConfig>(defaultBrowserConfig);

export const useBrowser = () => useContext(BrowserContext);

export const BrowserProvider = ({
  config,
  children,
}: {
  config: BrowserConfig;
  children: ReactNode;
}) => <BrowserContext.Provider value={config}>{children}</BrowserContext.Provider>;
