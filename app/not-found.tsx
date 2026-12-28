import Link from "next/link";
import { RootDocument } from "@/app/_components/root-document";
import { defaultLocale } from "@/i18n/routing";
import messages from "@/messages/en.json";
import { CircleIcon } from "lucide-react";

// Global 404 for URLs outside a valid `[locale]` segment. The root layout
// renders no `<html>`, so this page brings its own document shell. It renders
// in the default locale and must not read `cookies()`/`headers()` (or call
// next-intl request APIs): that would make every route dynamic.
export default function NotFound() {
  const t = messages.notFound;

  return (
    <RootDocument locale={defaultLocale}>
      <div className="flex items-center justify-center min-h-[100dvh]">
        <div className="max-w-md space-y-8 p-4 text-center">
          <div className="flex justify-center">
            <CircleIcon className="size-12 text-orange-500" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">{t.title}</h1>
          <p className="text-base text-gray-500">{t.description}</p>
          <Link
            href="/"
            className="max-w-48 mx-auto flex justify-center py-2 px-4 border border-gray-300 rounded-full shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
          >
            {t.backHome}
          </Link>
        </div>
      </div>
    </RootDocument>
  );
}
