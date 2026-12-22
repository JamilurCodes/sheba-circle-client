"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Circle, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { authCallbackHref, safeCallbackUrl } from "@/lib/auth-redirect";
import { signUp } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const passwordRequirements = [
  {
    label: "At least 6 characters",
    test: (value: string) => value.length >= 6,
  },
  {
    label: "One uppercase letter",
    test: (value: string) => /[A-Z]/.test(value),
  },
  {
    label: "One lowercase letter",
    test: (value: string) => /[a-z]/.test(value),
  },
];

function isValidPhotoUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));
  const loginHref = authCallbackHref("/login", callbackUrl);

  const [isPending, setIsPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const photoURL = String(formData.get("photoURL") ?? "").trim();

    if (name.length < 2) {
      toast.error("Please enter your full name.");
      return;
    }

    if (!emailPattern.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (!photoURL || !isValidPhotoUrl(photoURL)) {
      toast.error(
        "Please enter a valid photo URL starting with http:// or https://."
      );
      return;
    }

    const unmetRequirement = passwordRequirements.find(
      (requirement) => !requirement.test(password)
    );

    if (unmetRequirement) {
      toast.error(`Password requirement not met: ${unmetRequirement.label}.`);
      return;
    }

    setIsPending(true);

    try {
      const { error } = await signUp.email({
        name,
        email,
        password,
        image: photoURL,
      });

      if (error) {
        toast.error(
          error.message ??
            "We could not create your account. Please try again in a moment."
        );
        return;
      }

      toast.success("Your Sheba Circle account is ready. Welcome aboard!");
      router.push(callbackUrl);
      router.refresh();
    } catch {
      toast.error(
        "Something went wrong while creating your account. Please try again."
      );
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Card className="border-border/60 shadow-lg shadow-primary/5">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Create your account</CardTitle>
        <CardDescription>
          Join a circle of volunteers building stronger communities.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} noValidate>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Abdur Rahman"
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
              <FieldDescription>
                We&apos;ll use this address for event updates.
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="photoURL">Photo URL</FieldLabel>
              <Input
                id="photoURL"
                name="photoURL"
                type="url"
                autoComplete="url"
                placeholder="https://example.com/your-photo.jpg"
                required
              />
              <FieldDescription>
                Add a profile picture link so organizers can recognize you.
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  className="pr-10"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              <ul className="grid gap-1 text-xs">
                {passwordRequirements.map((requirement) => {
                  const isMet = requirement.test(password);

                  return (
                    <li
                      key={requirement.label}
                      className={cn(
                        "flex items-center gap-1.5 transition-colors",
                        isMet
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-muted-foreground"
                      )}
                    >
                      {isMet ? (
                        <Check className="size-3.5" />
                      ) : (
                        <Circle className="size-3.5" />
                      )}
                      {requirement.label}
                    </li>
                  );
                })}
              </ul>
            </Field>

            <Field>
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={isPending}
              >
                {isPending ? (
                  <>
                    <Spinner /> Creating account...
                  </>
                ) : (
                  "Create account"
                )}
              </Button>
            </Field>

            <FieldDescription className="text-center">
              Already have an account?{" "}
              <Link
                href={loginHref}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            </FieldDescription>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="h-[640px] animate-pulse rounded-xl bg-card ring-1 ring-foreground/10" />
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
