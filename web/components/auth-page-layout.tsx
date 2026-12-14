import Link from 'next/link';

type AuthPageLayoutProps = {
  title: string; // "Sign in"
  question: string; // "No account yet?"
  linkText: string; // "Sign up"
  linkHref: string; //  "/register"
  children: React.ReactNode; // das formular
};

// gemeinsamer rahmen für login- und register-seite
export function AuthPageLayout({
  title,
  question,
  linkText,
  linkHref,
  children,
}: AuthPageLayoutProps) {
  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-muted-foreground">
        {question}{' '}
        <Link href={linkHref} className="underline">
          {linkText}
        </Link>
      </p>
      {children}
    </main>
  );
}
