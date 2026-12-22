"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Logo } from "@/components/layout/logo";
import {
  ACCOUNT_NAV_ITEMS,
  PUBLIC_NAV_ITEMS,
  isNavItemActive,
} from "@/components/layout/navigation";
import { UserAvatar } from "@/components/layout/user-avatar";
import { useSignOut } from "@/hooks/use-sign-out";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const mobileItemClass =
  "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { data: session, isPending } = useSession();
  const { isSigningOut, signOut } = useSignOut(() => setOpen(false));

  const user = session?.user;
  const displayName = user?.name?.trim() || user?.email || "Member";
  const email = user?.email || "";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open navigation menu"
            className="size-10 rounded-full md:hidden"
          />
        }
      >
        <Menu className="size-5" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[min(22rem,90vw)] gap-0 p-0 sm:max-w-sm"
      >
        <SheetHeader className="border-b border-border/70 px-5 py-4 pr-12">
          <SheetTitle className="sr-only">Site navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Browse Sheba Circle pages and manage your account.
          </SheetDescription>
          <Logo />
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {PUBLIC_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavItemActive(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    mobileItemClass,
                    active
                      ? "bg-secondary text-secondary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Separator />

          {isPending ? (
            <div
              className="flex flex-col gap-3"
              aria-hidden="true"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="size-11 rounded-full" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-44" />
                </div>
              </div>
              <Skeleton className="h-11 w-full rounded-xl" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
          ) : user ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-3">
                <UserAvatar
                  name={displayName}
                  image={user.image}
                  className="size-11"
                  fallbackClassName="text-sm"
                />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium text-foreground">
                    {displayName}
                  </span>
                  {email ? (
                    <span className="truncate text-xs text-muted-foreground">
                      {email}
                    </span>
                  ) : null}
                </div>
              </div>

              <nav aria-label="Account" className="flex flex-col gap-1">
                {ACCOUNT_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isNavItemActive(pathname, item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        mobileItemClass,
                        active
                          ? "bg-secondary text-secondary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={isSigningOut}
                onClick={() => void signOut()}
                className="mt-1 h-11 justify-start gap-3 rounded-xl px-3"
              >
                {isSigningOut ? (
                  <Spinner />
                ) : (
                  <LogOut aria-hidden="true" />
                )}
                {isSigningOut ? "Signing out..." : "Sign out"}
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-sm leading-6 text-muted-foreground">
                Sign in to join events, create your own, and keep track of what
                you are attending.
              </p>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 w-full rounded-xl"
                )}
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-11 w-full rounded-xl shadow-sm shadow-primary/20"
                )}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
