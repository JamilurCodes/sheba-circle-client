"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { signOut } from "@/lib/auth-client";

export function useSignOut(onSignedOut?: () => void) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (isSigningOut) return;

    setIsSigningOut(true);

    try {
      const { error } = await signOut();

      if (error) {
        toast.error(
          error.message ?? "We could not sign you out. Please try again."
        );
        return;
      }

      toast.success("You have been signed out.");
      onSignedOut?.();
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Something went wrong while signing you out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  };

  return { isSigningOut, signOut: handleSignOut };
}
