import Link from "next/link";

/* "No account? Create one" line under the login and register forms. */
export function AuthSwitchLink({
  question,
  href,
  label,
}: {
  question: string;
  href: string;
  label: string;
}) {
  return (
    <p className="text-center text-sm text-muted-foreground">
      {question}{" "}
      <Link
        href={href}
        className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
      >
        {label}
      </Link>
    </p>
  );
}
