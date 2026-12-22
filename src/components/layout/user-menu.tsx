"use client";

import Link from "next/link";
import { ChevronDown, LogOut } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { ACCOUNT_NAV_ITEMS } from "@/components/layout/navigation";
import { UserAvatar } from "@/components/layout/user-avatar";
import { useSignOut } from "@/hooks/use-sign-out";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export function UserMenu() {
  const { data: session, isPending } = useSession();
  const { isSigningOut, signOut } = useSignOut();

  if (isPending) {
    return (
      <div className="flex items-center gap-2" aria-hidden="true">
        <Skeleton className="size-9 rounded-full" />
        <Skeleton className="hidden h-4 w-24 lg:block" />
      </div>
    );
  }

  const user = session?.user;

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className={cn(
            buttonVariants({ variant: "ghost", size: "lg" }),
            "h-10 rounded-full px-4"
          )}
        >
          Login
        </Link>
        <Link
          href="/register"
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            "h-10 rounded-full px-4 shadow-sm shadow-primary/20"
          )}
        >
          Register
        </Link>
      </div>
    );
  }

  const displayName = user.name?.trim() || user.email || "Sheba Circle member";
  const email = user.email || "";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="lg"
            title={email ? `${displayName} (${email})` : displayName}
            aria-label={`Open account menu for ${displayName}`}
            className="h-11 gap-2 rounded-full px-1.5 pr-2.5"
          />
        }
      >
        <UserAvatar name={displayName} image={user.image} />
        <span className="hidden max-w-28 truncate text-sm font-medium md:inline lg:max-w-36">
          {displayName}
        </span>
        <ChevronDown
          className="size-4 text-muted-foreground"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-64 rounded-xl p-1.5"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-2 font-normal">
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-sm font-medium text-foreground">
                {displayName}
              </span>
              {email ? (
                <span className="truncate text-xs text-muted-foreground">
                  {email}
                </span>
              ) : null}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {ACCOUNT_NAV_ITEMS.map((item) => {
          const Icon = item.icon;

          return (
            <DropdownMenuItem
              key={item.href}
              render={<Link href={item.href} />}
              className="h-10 cursor-pointer gap-2.5 rounded-lg px-2"
            >
              <Icon aria-hidden="true" />
              {item.label}
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          disabled={isSigningOut}
          onClick={() => void signOut()}
          className="h-10 cursor-pointer gap-2.5 rounded-lg px-2"
        >
          {isSigningOut ? <Spinner /> : <LogOut aria-hidden="true" />}
          {isSigningOut ? "Signing out..." : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
