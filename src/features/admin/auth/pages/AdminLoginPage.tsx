import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import FormField from "../../../../core/components/FormField";
import LanguageSwitcher from "../../../../core/components/LanguageSwitcher";
import Logo from "../../../../core/components/Logo";
import { BTN_PRIMARY, INPUT_CLASS } from "../../../../core/constants/styles";
import { toAppError } from "../../../../core/errors/toAppError";
import { useLanguage } from "../../../../core/hooks/useLanguage";
import type { TranslationKey } from "../../../../core/l10n";
import { ROUTES } from "../../../../app/routes/routes";
import { useAdminAuth } from "../hooks/useAdminAuth";
import { validateAdminLogin } from "../validation/adminLogin.validation";
import { useDocumentMeta } from "../../../../core/hooks/useDocumentMeta";

interface LoginErrors {
  email?: TranslationKey;
  password?: TranslationKey;
}

export default function AdminLoginPage() {
  const { t } = useLanguage();
  const { user, signIn } = useAdminAuth();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const nextErrors = validateAdminLogin({ email, password });
  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname ?? ROUTES.admin;
useDocumentMeta({ title: t("admin.login.title"), noIndex: true })
  if (user) return <Navigate to={from} replace />;
  
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;

    setErrors(nextErrors);
    setSubmitError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setPending(true);
    try {
      await signIn(email, password);
    } catch (error) {
      setSubmitError(t(toAppError(error).messageKey));
      setPending(false);
    }
  }

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center bg-surface px-4 py-10">
      <div className="absolute end-4 top-4">
        <LanguageSwitcher />
      </div>

      <div className="w-full max-w-md border-t-2 border-primary bg-card p-8 shadow-sm sm:p-10">
        <div className="flex justify-center">
          <Logo className="text-2xl" />
        </div>

        <h1 className="mt-8 text-center text-h3 uppercase">
          {t("admin.login.title")}
        </h1>
        <p className="mt-2 text-center text-body-sm text-muted">
          {t("admin.login.subtitle")}
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 flex flex-col gap-5"
        >
          <FormField
            id="admin-email"
            label={t("admin.login.email")}
            error={errors.email ? t(errors.email) : undefined}
          >
            <div className="relative">
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("admin.login.emailPlaceholder")}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={
                  errors.email ? "admin-email-error" : undefined
                }
                className={`${INPUT_CLASS} pe-11`}
              />
              <ShieldCheck
                size={18}
                className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-muted"
              />
            </div>
          </FormField>

          <FormField
            id="admin-password"
            label={t("admin.login.password")}
            error={errors.password ? t(errors.password) : undefined}
          >
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={errors.password ? true : undefined}
                aria-describedby={
                  errors.password ? "admin-password-error" : undefined
                }
                className={`${INPUT_CLASS} pe-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={
                  showPassword
                    ? t("admin.login.hidePassword")
                    : t("admin.login.showPassword")
                }
                className="absolute end-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center text-muted transition-colors hover:text-ink"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </FormField>

          {submitError && (
            <p
              role="alert"
              className="border border-primary bg-primary/5 p-3 text-body-sm text-primary"
            >
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className={`${BTN_PRIMARY} w-full gap-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-primary`}
          >
            {pending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                {t("admin.login.submitting")}
              </>
            ) : (
              <>
                {t("admin.login.submit")}
                <ArrowRight size={16} className="rtl:rotate-180" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 border-t border-line pt-5 text-center">
          <Link
            to={ROUTES.home}
            className="font-label text-label uppercase tracking-[0.12em] text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
          >
            {t("admin.login.backToStore")}
          </Link>
        </div>
      </div>
    </div>
  );
}
