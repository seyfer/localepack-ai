"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import "vanilla-cookieconsent/dist/cookieconsent.css";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function updateGoogleConsent(analyticsAllowed: boolean) {
  if (typeof window === "undefined" || !window.gtag) return;
  window.gtag("consent", "update", {
    analytics_storage: analyticsAllowed ? "granted" : "denied",
  });
}

export function CookieConsentBanner() {
  const [shouldLoad, setShouldLoad] = useState(false);
  const locale = useLocale();
  const t = useTranslations("common.cookieConsent");

  useEffect(() => {
    const timer = setTimeout(() => setShouldLoad(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!shouldLoad) return;

    import("vanilla-cookieconsent").then(CookieConsent => {
      const consentTranslation = {
        consentModal: {
          title: t("consentModal.title"),
          description: t("consentModal.description"),
          acceptAllBtn: t("consentModal.acceptAllBtn"),
          acceptNecessaryBtn: t("consentModal.acceptNecessaryBtn"),
          showPreferencesBtn: t("consentModal.showPreferencesBtn"),
          footer: `
            <a href="/${locale}/privacy">${t("links.privacyPolicy")}</a>
            <a href="/${locale}/terms">${t("links.cookiePolicy")}</a>
          `,
        },
        preferencesModal: {
          title: t("preferencesModal.title"),
          acceptAllBtn: t("preferencesModal.acceptAllBtn"),
          acceptNecessaryBtn: t("preferencesModal.acceptNecessaryBtn"),
          savePreferencesBtn: t("preferencesModal.savePreferencesBtn"),
          closeIconLabel: t("preferencesModal.closeIconLabel"),
          sections: [
            {
              title: t("preferencesModal.sections.usage.title"),
              description: t("preferencesModal.sections.usage.description"),
            },
            {
              title: t("preferencesModal.sections.necessary.title"),
              description: t("preferencesModal.sections.necessary.description"),
              linkedCategory: "necessary",
            },
            {
              title: t("preferencesModal.sections.analytics.title"),
              description: t("preferencesModal.sections.analytics.description"),
              linkedCategory: "analytics",
            },
          ],
        },
      };

      CookieConsent.run({
        guiOptions: {
          consentModal: { layout: "box inline", position: "bottom center" },
          preferencesModal: { layout: "box" },
        },
        categories: {
          necessary: { enabled: true, readOnly: true },
          analytics: {
            autoClear: {
              cookies: [{ name: /^_ga/ }, { name: "_gid" }],
            },
          },
        },
        onFirstConsent: ({ cookie }) => {
          updateGoogleConsent(cookie.categories.includes("analytics"));
        },
        onConsent: ({ cookie }) => {
          updateGoogleConsent(cookie.categories.includes("analytics"));
        },
        onChange: ({ cookie }) => {
          updateGoogleConsent(cookie.categories.includes("analytics"));
        },
        language: {
          default: locale,
          translations: { [locale]: consentTranslation, en: consentTranslation },
        },
      });
    });
  }, [locale, shouldLoad, t]);

  return null;
}
