import { Logo } from "@/components/layout/logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center gap-6 overflow-hidden bg-muted/30 px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-24 size-72 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-32 size-72 rounded-full bg-primary/10 blur-3xl"
      />

      <Logo className="relative" />

      <div className="relative w-full max-w-md">{children}</div>

      <p className="relative max-w-sm text-center text-sm text-muted-foreground">
        Connecting volunteers with the communities that need them most.
      </p>
    </div>
  );
}
