import { Field } from "@/components/form/field";

const PASSWORD_RULES =
  "At least 8 characters, with a lowercase letter, an uppercase letter and a number";

/** The new-account inputs; `prefix` nests their names, e.g. "account.". */
export function AccountFields({
  prefix = "",
  errors,
}: {
  prefix?: string;
  errors: Record<string, string>;
}) {
  const f = (name: string) => ({
    name: prefix + name,
    error: errors[prefix + name],
  });
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="First name"
          {...f("firstName")}
          autoComplete="given-name"
          required
          maxLength={100}
        />
        <Field
          label="Last name"
          {...f("lastName")}
          autoComplete="family-name"
          required
          maxLength={100}
        />
      </div>
      <Field
        label="Email"
        {...f("email")}
        type="email"
        autoComplete="email"
        required
      />
      <Field
        label="Phone (optional)"
        {...f("phone")}
        type="tel"
        autoComplete="tel"
      />
      {/* Mirrors the server's rules so most mistakes are caught before submit; the server still enforces them. */}
      <Field
        label="Password"
        {...f("password")}
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        maxLength={128}
        pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).*"
        title={PASSWORD_RULES}
        hint={PASSWORD_RULES}
      />
    </>
  );
}
