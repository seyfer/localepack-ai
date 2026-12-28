"use client";

import { NextIntlClientProvider, type AbstractIntlMessages } from "next-intl";

interface I18nProviderWrapperProps {
  children: React.ReactNode;
  locale: string;
  messages: AbstractIntlMessages;
  now?: Date;
}

export function I18nProviderWrapper({ children, locale, messages, now }: I18nProviderWrapperProps) {
  return (
    <NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC" now={now}>
      {children}
    </NextIntlClientProvider>
  );
}
