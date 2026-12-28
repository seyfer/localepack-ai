"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  text?: string;
  className?: string;
}

const sizeMap = {
  sm: { container: "w-6 h-6", icon: 24 },
  md: { container: "w-8 h-8", icon: 32 },
  lg: { container: "w-12 h-12", icon: 48 },
};

export function Logo({ size = "md", showText = true, text = "LocalePack", className }: LogoProps) {
  const { container, icon } = sizeMap[size];

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className={cn(container, "relative")}>
        <Image
          src="/assets/logo.svg"
          alt="LocalePack Logo"
          width={icon}
          height={icon}
          className="rounded-lg"
        />
      </div>
      {showText && (
        <span
          className={cn("font-semibold tracking-tight", {
            "text-sm": size === "sm",
            "text-lg": size === "md",
            "text-xl": size === "lg",
          })}
        >
          {text}
        </span>
      )}
    </div>
  );
}
