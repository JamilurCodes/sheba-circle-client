"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  ClipboardList,
  Clock,
  LogIn,
  Mail,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Ticket,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import {
  ProfileAvatarPreview,
} from "@/components/profile/profile-avatar-preview";
import { ProfileContentSkeleton } from "@/components/profile/profile-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { updateUser, useSession } from "@/lib/auth-client";
import { authCallbackHref } from "@/lib/auth-redirect";
import {
  PROFILE_NAME_LIMITS,
  validateProfileDraft,
  validateProfileImageUrl,
  validateProfileName,
} from "@/lib/profile-validation";
import { cn } from "@/lib/utils";

const NAME_INPUT_ID = "profile-display-name";
const IMAGE_INPUT_ID = "profile-image-url";
const NAME_DESCRIPTION_ID = "profile-display-name-description";
const NAME_ERROR_ID = "profile-display-name-error";
const IMAGE_DESCRIPTION_ID = "profile-image-url-description";
const IMAGE_ERROR_ID = "profile-image-url-error";

const INPUT_CLASS =
  "h-11 rounded-xl bg-background px-3.5 text-base md:text-sm dark:bg-input/30";

const UPDATE_FALLBACK_ERROR =
  "We couldn't save your profile right now. Please try again in a moment.";
const NETWORK_ERROR_MESSAGE =
  "We can't reach the server right now. Check your connection and try again.";

interface ProfileEditorUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  emailVerified?: boolean | null;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
}

interface ProfileEditorProps {
  user: ProfileEditorUser;
  refetch: () => Promise<void>;
}

function formatAccountDate(value: string | Date | null | undefined): string | null {
  if (!value) return null;

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function getUpdateErrorMessage(error: {
  status?: number;
  message?: string;
}): string {
  if (error.status === 401) {
    return "Your session has expired. Please sign in again to update your profile.";
  }

  if (!error.status) {
    return NETWORK_ERROR_MESSAGE;
  }

  return error.message?.trim() || UPDATE_FALLBACK_ERROR;
}

function AccountInfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 py-3 first:pt-0 last:pb-0">
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <dt className="text-[0.7rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          {label}
        </dt>
        <dd className="mt-1 text-sm leading-6 font-medium wrap-break-word text-foreground">
          {children}
        </dd>
      </div>
    </div>
  );
}

function ProfileEditor({ user, refetch }: ProfileEditorProps) {
  const initialName = user.name?.trim() ?? "";
  const initialImage = user.image?.trim() ?? "";

  const [name, setName] = useState(initialName);
  const [imageUrl, setImageUrl] = useState(initialImage);
  const [touched, setTouched] = useState({ name: false, imageUrl: false });
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const submitLockRef = useRef(false);

  const trimmedName = name.trim();
  const trimmedImage = imageUrl.trim();
  const nameError = validateProfileName(name);
  const imageError = validateProfileImageUrl(imageUrl);
  const showNameError = (touched.name || hasSubmitted) && nameError;
  const showImageError = (touched.imageUrl || hasSubmitted) && imageError;
  const isDirty = trimmedName !== initialName || trimmedImage !== initialImage;
  const hasRawChanges = name !== initialName || imageUrl !== initialImage;

  const email = user.email?.trim() ?? "";
  const displayName = trimmedName || "Your profile";
  const memberSince = formatAccountDate(user.createdAt);
  const lastUpdated = formatAccountDate(user.updatedAt);
  const emailVerified =
    typeof user.emailVerified === "boolean" ? user.emailVerified : null;
  const isOverNameLimit = trimmedName.length > PROFILE_NAME_LIMITS.max;

  const handleNameChange = (value: string) => {
    setName(value);
    setFormError(null);
  };

  const handleImageChange = (value: string) => {
    setImageUrl(value);
    setFormError(null);
  };

  const handleReset = () => {
    if (isSaving || submitLockRef.current) return;

    setName(initialName);
    setImageUrl(initialImage);
    setTouched({ name: false, imageUrl: false });
    setHasSubmitted(false);
    setFormError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setTouched({ name: true, imageUrl: true });
    setHasSubmitted(true);
    setFormError(null);

    const errors = validateProfileDraft({ name, imageUrl });
    if (errors.name || errors.imageUrl) {
      document
        .getElementById(errors.name ? NAME_INPUT_ID : IMAGE_INPUT_ID)
        ?.focus();
      return;
    }

    if (!isDirty || submitLockRef.current) return;

    submitLockRef.current = true;
    setIsSaving(true);

    try {
      const { error } = await updateUser({
        name: trimmedName,
        image: trimmedImage || null,
      });

      if (error) {
        const message = getUpdateErrorMessage(error);
        setFormError(message);
        toast.error(message);
        return;
      }

      await refetch();
      toast.success("Profile updated. Your changes are now live.");
    } catch {
      setFormError(UPDATE_FALLBACK_ERROR);
      toast.error(UPDATE_FALLBACK_ERROR);
    } finally {
      submitLockRef.current = false;
      setIsSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8">
      <section
        aria-labelledby="profile-edit-heading"
        className="order-2 overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_20px_50px_-32px_rgba(34,51,39,0.38)] sm:p-0 lg:order-1"
      >
        <div className="h-1.5 w-full bg-linear-to-r from-primary via-brand-accent to-primary/40" />
        <div className="p-5 sm:p-7">
        <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
          Edit profile
        </p>
        <h2
          id="profile-edit-heading"
          className="mt-1 font-heading text-2xl font-semibold sm:text-[1.65rem]"
        >
          Update your details
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Choose the name and photo neighbours see across Sheba Circle. Your
          changes appear on your profile and navigation right after you save.
        </p>

        <form noValidate onSubmit={handleSubmit} className="mt-6">
          <FieldGroup>
            <Field data-invalid={Boolean(showNameError)}>
              <div className="flex items-center justify-between gap-3">
                <FieldLabel htmlFor={NAME_INPUT_ID}>Display name</FieldLabel>
                <span
                  aria-hidden="true"
                  className={cn(
                    "text-xs tabular-nums",
                    isOverNameLimit
                      ? "text-destructive"
                      : "text-muted-foreground"
                  )}
                >
                  {trimmedName.length}/{PROFILE_NAME_LIMITS.max}
                </span>
              </div>
              <Input
                id={NAME_INPUT_ID}
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Your display name"
                value={name}
                onChange={(event) => handleNameChange(event.target.value)}
                onBlur={() =>
                  setTouched((previous) => ({ ...previous, name: true }))
                }
                disabled={isSaving}
                aria-invalid={Boolean(showNameError)}
                aria-describedby={
                  showNameError
                    ? `${NAME_DESCRIPTION_ID} ${NAME_ERROR_ID}`
                    : NAME_DESCRIPTION_ID
                }
                className={INPUT_CLASS}
              />
              <FieldDescription id={NAME_DESCRIPTION_ID}>
                This name appears on events you host and next to activities you
                join.
              </FieldDescription>
              {showNameError ? (
                <FieldError id={NAME_ERROR_ID}>{nameError}</FieldError>
              ) : null}
            </Field>

            <Field data-invalid={Boolean(showImageError)}>
              <FieldLabel htmlFor={IMAGE_INPUT_ID}>
                Profile photo URL
              </FieldLabel>
              <Input
                id={IMAGE_INPUT_ID}
                name="imageUrl"
                type="url"
                inputMode="url"
                autoComplete="url"
                placeholder="https://example.com/your-photo.jpg"
                value={imageUrl}
                onChange={(event) => handleImageChange(event.target.value)}
                onBlur={() =>
                  setTouched((previous) => ({ ...previous, imageUrl: true }))
                }
                disabled={isSaving}
                aria-invalid={Boolean(showImageError)}
                aria-describedby={
                  showImageError
                    ? `${IMAGE_DESCRIPTION_ID} ${IMAGE_ERROR_ID}`
                    : IMAGE_DESCRIPTION_ID
                }
                className={INPUT_CLASS}
              />
              <FieldDescription id={IMAGE_DESCRIPTION_ID}>
                Paste a public http:// or https:// image link, or leave this
                blank to show your initials.
              </FieldDescription>
              {showImageError ? (
                <FieldError id={IMAGE_ERROR_ID}>{imageError}</FieldError>
              ) : null}
            </Field>

            {formError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-3 text-sm leading-6 text-destructive"
              >
                <AlertCircle
                  className="mt-1 size-4 shrink-0"
                  aria-hidden="true"
                />
                <p>{formError}</p>
              </div>
            ) : null}

            <div className="flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-muted-foreground">
                Your email address and password are managed separately and
                cannot be changed here.
              </p>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={!hasRawChanges || isSaving}
                  onClick={handleReset}
                  className="h-11 rounded-xl px-4 text-sm font-semibold"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Reset
                </Button>
                <Button
                  type="submit"
                  size="lg"
                  disabled={!isDirty || isSaving}
                  className="h-11 gap-2 rounded-xl px-5 text-sm font-semibold shadow-lg shadow-primary/20"
                >
                  {isSaving ? (
                    <>
                      <Spinner aria-hidden="true" />
                      Saving changes...
                    </>
                  ) : (
                    <>
                      <Save className="size-4" aria-hidden="true" />
                      Save changes
                    </>
                  )}
                </Button>
              </div>
            </div>
          </FieldGroup>
        </form>
        </div>
      </section>

      <div className="order-1 flex flex-col gap-5 lg:sticky lg:top-24 lg:order-2">
        <section
          aria-labelledby="profile-preview-heading"
          className="group relative isolate overflow-hidden rounded-3xl border border-primary/10 bg-card shadow-[0_24px_60px_-28px_rgba(34,51,39,0.45)] ring-1 ring-foreground/5"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-28 bg-[linear-gradient(135deg,var(--primary)_0%,transparent_58%),linear-gradient(315deg,var(--accent)_0%,transparent_70%)] opacity-90"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-5 right-5 size-20 rounded-full border border-primary-foreground/20 bg-primary-foreground/5 backdrop-blur-sm"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-9 right-9 size-8 rounded-full bg-brand-accent/80 shadow-[0_0_28px_rgba(226,183,95,0.55)]"
          />

          <div className="relative border-b border-border/70 px-5 pt-5 pb-7 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <p className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-card/85 px-3 py-1.5 text-[0.68rem] font-semibold tracking-[0.14em] text-primary uppercase shadow-sm backdrop-blur-md">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 rounded-full",
                    isDirty
                      ? "bg-brand-accent"
                      : "bg-emerald-500 motion-safe:animate-pulse"
                  )}
                />
                {isDirty ? "Preview updated" : "Profile preview"}
              </p>
              <span className="rounded-full border border-primary-foreground/15 bg-card/75 px-2.5 py-1 text-[0.65rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase backdrop-blur-md">
                Member
              </span>
            </div>

            <div className="mt-8">
              <ProfileAvatarPreview
                name={name}
                imageUrl={imageUrl}
                isDirty={isDirty}
              />
            </div>

            <div className="mt-5 text-center">
              <h2
                id="profile-preview-heading"
                className="font-heading text-[1.7rem] font-semibold leading-tight wrap-break-word"
              >
                {displayName}
              </h2>
              {email ? (
                <p className="mx-auto mt-1.5 max-w-full text-sm break-all text-muted-foreground">
                  {email}
                </p>
              ) : null}
              {emailVerified !== null ? (
                <Badge
                  variant="outline"
                  className={cn(
                    "mt-3 h-7 gap-1.5 rounded-full px-3 text-[0.68rem] font-semibold tracking-wide",
                    emailVerified
                      ? "border-primary/20 bg-primary/10 text-primary"
                      : "border-border bg-muted/60 text-muted-foreground"
                  )}
                >
                  <BadgeCheck className="size-3.5" aria-hidden="true" />
                  {emailVerified ? "Email verified" : "Email not verified"}
                </Badge>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-3 bg-muted/20 px-5 py-4 sm:px-6">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
            >
              <UserRound className="size-4" />
            </span>
            <p className="text-xs leading-5 text-muted-foreground">
              This is how neighbours will recognise you on Sheba Circle.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="account-details-heading"
          className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm shadow-primary/5 sm:p-6"
        >
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            Account
          </p>
          <h2
            id="account-details-heading"
            className="mt-1 font-heading text-xl font-semibold"
          >
            Account details
          </h2>

          <dl className="mt-4 divide-y divide-border/70">
            <AccountInfoRow icon={Mail} label="Email address">
              {email || "Not provided"}
            </AccountInfoRow>

            {emailVerified !== null ? (
              <AccountInfoRow icon={ShieldCheck} label="Email status">
                <Badge
                  variant="outline"
                  className={cn(
                    "h-6 gap-1.5 px-2.5 text-[0.7rem] font-semibold tracking-wide",
                    emailVerified
                      ? "border-primary/20 bg-primary/10 text-primary"
                      : "border-border bg-muted/60 text-muted-foreground"
                  )}
                >
                  {emailVerified ? "Verified" : "Not verified"}
                </Badge>
              </AccountInfoRow>
            ) : null}

            {memberSince ? (
              <AccountInfoRow icon={CalendarDays} label="Member since">
                {memberSince}
              </AccountInfoRow>
            ) : null}

            {lastUpdated ? (
              <AccountInfoRow icon={Clock} label="Profile last updated">
                {lastUpdated}
              </AccountInfoRow>
            ) : null}
          </dl>

          <div className="mt-4 border-t border-border/70 pt-4">
            <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              Quick links
            </p>
            <div className="mt-2 grid gap-1">
              <Link
                href="/manage-events"
                className="flex h-10 items-center justify-between gap-2 rounded-lg px-2 text-sm font-medium text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="inline-flex items-center gap-2.5">
                  <ClipboardList
                    className="size-4 text-primary"
                    aria-hidden="true"
                  />
                  Manage Events
                </span>
                <ArrowUpRight
                  className="size-4 text-muted-foreground"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/joined-events"
                className="flex h-10 items-center justify-between gap-2 rounded-lg px-2 text-sm font-medium text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Ticket className="size-4 text-primary" aria-hidden="true" />
                  Joined Events
                </span>
                <ArrowUpRight
                  className="size-4 text-muted-foreground"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function ProfileUnavailable({
  showRetry,
  onRetry,
}: {
  showRetry: boolean;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center shadow-lg shadow-primary/5 sm:py-16"
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <UserRound className="size-6" aria-hidden="true" />
      </span>
      <div className="max-w-md space-y-1.5">
        <h2 className="font-heading text-2xl font-semibold">
          {showRetry
            ? "We couldn't load your profile"
            : "Your session has ended"}
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">
          {showRetry
            ? "Something interrupted loading your account details. Please try again in a moment."
            : "Sign in again to view and update your Sheba Circle profile."}
        </p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        {showRetry ? (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-10 gap-2 rounded-xl bg-card px-4 text-sm font-semibold"
            onClick={onRetry}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        ) : null}
        <Link
          href={authCallbackHref("/login", "/profile")}
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-10 gap-2 rounded-xl px-4 text-sm font-semibold"
          )}
        >
          <LogIn className="size-4" aria-hidden="true" />
          Sign in
        </Link>
      </div>
    </div>
  );
}

export function ProfileClient() {
  const { data: session, isPending, error, refetch } = useSession();

  if (isPending) {
    return <ProfileContentSkeleton />;
  }

  const user = session?.user;

  if (!user) {
    const isUnauthorized = error?.status === 401;

    return (
      <ProfileUnavailable
        showRetry={Boolean(error) && !isUnauthorized}
        onRetry={() => void refetch()}
      />
    );
  }

  const sessionKey = [
    user.id,
    user.name ?? "",
    user.image ?? "",
    user.updatedAt ? new Date(user.updatedAt).getTime() : "",
  ].join(":");

  return (
    <ProfileEditor
      key={sessionKey}
      user={user}
      refetch={async () => {
        await refetch();
      }}
    />
  );
}
