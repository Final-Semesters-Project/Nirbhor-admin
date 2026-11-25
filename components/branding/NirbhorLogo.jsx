"use client";

import React from "react";

/**
 * Nirbhor Brand Logo
 * A refined, modern tech emblem inspired by seamless connection, reliability,
 * and service trust. Clean geometric loops meeting in harmony.
 */
export default function NirbhorLogo({ 
  variant = "dark", // "dark" (emerald icon + dark text), "light" (white/mint icon + white text), "icon-only"
  size = "md", // "sm", "md", "lg", "xl"
  showAdminBadge = false,
  subtitle = null,
  className = "" 
}) {
  const iconSizes = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-12 h-12",
    xl: "w-14 h-14"
  };

  const textSizes = {
    sm: "text-lg font-bold",
    md: "text-2xl font-bold tracking-tight",
    lg: "text-3xl font-extrabold tracking-tight",
    xl: "text-4xl font-extrabold tracking-tight"
  };

  const isLight = variant === "light";

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Official Brand Logo Image */}
      <div
        className={`relative shrink-0 flex items-center justify-center overflow-hidden rounded-xl ${
          iconSizes[size] || iconSizes.md
        } ${isLight ? "ring-1 ring-white/20" : "shadow-sm border border-emerald-900/10"}`}
      >
        <img
          src="/images/logo.png"
          alt="Nirbhor Logo"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Typography: "Nirbhor" */}
      {variant !== "icon-only" && (
        <div className="flex flex-col leading-tight">
          <div className="flex items-center gap-2">
            <span
              className={`${textSizes[size] || textSizes.md} font-bold ${
                isLight ? "text-white" : "text-[#165a46]"
              }`}
              style={{
                fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                letterSpacing: "-0.035em"
              }}
            >
              Nirbhor
            </span>

            {/* Optional Admin Badge - strictly false on login screen */}
            {showAdminBadge && (
              <span
                className={`text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded ${
                  isLight
                    ? "bg-white/20 text-emerald-100"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                Admin
              </span>
            )}
          </div>

          {subtitle && (
            <span
              className={`text-[11px] font-medium tracking-wide ${
                isLight ? "text-emerald-100/75" : "text-gray-500"
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
