"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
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
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { authCallbackHref, safeCallbackUrl } from "@/lib/auth-redirect";
import { signIn } from "@/lib/auth-client";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="#4285F4"
        d="M21.35 12.23c0-.71-.06-1.4-.18-2.06H12v3.9h5.24a4.48 4.48 0 0 1-1.94 2.94v2.45h3.14c1.84-1.7 2.91-4.2 2.91-7.23Z"
      />
      <path
        fill="#34A853"
        d="M12 21.5c2.63 0 4.83-.87 6.44-2.36l-3.14-2.45c-.87.58-1.98.92-3.3.92-2.54 0-4.69-1.71-5.46-4.01H3.3v2.53A9.75 9.75 0 0 0 12 21.5Z"
      />
      <path
        fill="#FBBC05"
        d="M6.54 13.6a5.86 5.86 0 0 1 0-3.7V7.37H3.3a9.75 9.75 0 0 0 0 8.76l3.24-2.53Z"
      />
      <path
        fill="#EA4335"
        d="M12 6.39c1.43 0 2.71.49 3.72 1.45l2.79-2.79A9.36 9.36 0 0 0 12 2.5a9.75 9.75 0 0 0-8.7 4.87l3.24 2.53C7.31 8.1 9.46 6.39 12 6.39Z"
      />
    </svg>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));
  const registerHref = authCallbackHref("/register", callbackUrl);

  const [isEmailPending, setIsEmailPending] = useState(false);
  const [isGooglePending, setIsGooglePending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleEmailSignIn = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    if (!email || !password) {
      toast.error("Enter both your email and password to continue.");
      return;
    }

    if (!emailPattern.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsEmailPending(true);

    try {
      const { error } = await signIn.email({ email, password });

      if (error) {
        toast.error(
          error.message ??
            "We could not sign you in. Check your credentials and try again."
        );
        return;
      }

      toast.success("Welcome back to Sheba Circle!");
      router.push(callbackUrl);
      router.refresh();
    } catch {
      toast.error("Something went wrong while signing you in. Please try again.");
    } finally {
      setIsEmailPending(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGooglePending(true);

    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: callbackUrl,
      });

      if (error) {
        toast.error(
          error.message ?? "Google sign-in failed. Please try again."
        );
      }
    } catch {
      toast.error(
        "Something went wrong while connecting to Google. Please try again."
      );
    } finally {
      setIsGooglePending(false);
    }
  };

  return (
    <Card className="border-border/60 shadow-lg shadow-primary/5">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Welcome back</CardTitle>
        <CardDescription>
          Sign in to join events and keep track of the difference you make.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleEmailSignIn} noValidate>
          <FieldGroup>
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
            </Field>

            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="pr-10"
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
            </Field>

            <Field>
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={isEmailPending}
              >
                {isEmailPending ? (
                  <>
                    <Spinner /> Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </Button>
            </Field>

            <FieldSeparator>or continue with</FieldSeparator>

            <Field>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full"
                onClick={handleGoogleSignIn}
                disabled={isGooglePending}
              >
                {isGooglePending ? <Spinner /> : <GoogleIcon />}
                Continue with Google
              </Button>
            </Field>

            <FieldDescription className="text-center">
              New to Sheba Circle?{" "}
              <Link
                href={registerHref}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </FieldDescription>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="h-[430px] animate-pulse rounded-xl bg-card ring-1 ring-foreground/10" />
      }
    >
      <LoginForm />
    </Suspense>
  );
}
