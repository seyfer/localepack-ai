"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { isServerErrorCode, translateServerError } from "@/lib/server-errors";
import { ArrowLeft, CheckCircle, Loader2, Package, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import ReCAPTCHA from "react-google-recaptcha";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";
const isProduction = process.env.NODE_ENV === "production";

export default function SupportClient() {
  const searchParams = useSearchParams();
  const t = useTranslations("support");
  const tCommon = useTranslations("common");
  const tServer = useTranslations("server");

  const [name, setName] = useState("");
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [orderId, setOrderId] = useState(searchParams.get("orderId") || "");
  const [message, setMessage] = useState("");
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const requiresRecaptcha = isProduction && !!RECAPTCHA_SITE_KEY;
  const canSubmit =
    email && isEmailValid && message.trim().length > 0 && (!requiresRecaptcha || !!recaptchaToken);

  const handleRecaptchaChange = useCallback(
    (token: string | null) => {
      setRecaptchaToken(token);
      if (token && error) setError(null);
    },
    [error],
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    if (requiresRecaptcha && !recaptchaToken) {
      setError(t("recaptchaRequired"));
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/support`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || undefined,
          email: email.trim(),
          orderId: orderId.trim() || undefined,
          message: message.trim(),
          ...(isProduction && recaptchaToken ? { recaptchaToken } : {}),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "UNKNOWN");
      }

      setIsSuccess(true);
      setName("");
      setEmail("");
      setOrderId("");
      setMessage("");
      recaptchaRef.current?.reset();
      setRecaptchaToken(null);
    } catch (err) {
      const errMsg = (err as Error).message || "UNKNOWN";
      setError(isServerErrorCode(errMsg) ? translateServerError(tServer, errMsg) : errMsg);
      recaptchaRef.current?.reset();
      setRecaptchaToken(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-4">
          <Link href="/" className="group flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground transition-colors group-hover:bg-primary">
              <Package className="h-4 w-4 text-background" />
            </div>
            <span className="text-lg font-semibold tracking-tight">{tCommon("brandName")}</span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("backToHome")}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-12">
        {isSuccess ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
              <CheckCircle className="h-12 w-12 text-green-500" />
              <h2 className="text-2xl font-semibold">{t("messageSent")}</h2>
              <p className="text-muted-foreground">{t("messageSentDesc")}</p>
              <Button variant="outline" onClick={() => setIsSuccess(false)}>
                {t("sendAnother")}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">{t("title")}</CardTitle>
              <CardDescription>{t("cardDesc")}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name */}
                <div className="space-y-2">
                  <Label htmlFor="name">
                    {t("nameLabel")}{" "}
                    <span className="text-muted-foreground">{t("nameOptional")}</span>
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder={t("namePlaceholder")}
                    value={name}
                    onChange={e => setName(e.target.value)}
                  />
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email">
                    {t("emailLabel")} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder={t("emailPlaceholder")}
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                  {email && !isEmailValid && (
                    <p className="text-sm text-destructive">{t("emailError")}</p>
                  )}
                </div>

                {/* Order ID */}
                <div className="space-y-2">
                  <Label htmlFor="orderId">
                    {t("orderIdLabel")}{" "}
                    <span className="text-muted-foreground">{t("nameOptional")}</span>
                  </Label>
                  <Input
                    id="orderId"
                    type="text"
                    placeholder={t("orderIdPlaceholder")}
                    value={orderId}
                    onChange={e => setOrderId(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">{t("orderIdHelp")}</p>
                </div>

                {/* Message */}
                <div className="space-y-2">
                  <Label htmlFor="message">
                    {t("messageLabel")} <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="message"
                    placeholder={t("messagePlaceholder")}
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    rows={8}
                    required
                  />
                </div>

                {/* reCAPTCHA — production only */}
                {isProduction && RECAPTCHA_SITE_KEY && (
                  <div className="space-y-2">
                    <ReCAPTCHA
                      ref={recaptchaRef}
                      sitekey={RECAPTCHA_SITE_KEY}
                      onChange={handleRecaptchaChange}
                    />
                  </div>
                )}

                {/* Error */}
                {error && (
                  <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {error}
                  </p>
                )}

                {/* Submit */}
                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={!canSubmit || isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t("sending")}
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      {t("sendButton")}
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Alternative Contact */}
        <p className="mt-8 text-center text-sm text-muted-foreground">
          {t("directEmailText")}{" "}
          <a href="mailto:support@localepack.dev" className="text-primary hover:underline">
            support@localepack.dev
          </a>
        </p>
      </main>
    </div>
  );
}
