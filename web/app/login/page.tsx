import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getUsername } from '@/lib/session';
import { LoginForm } from './login-form';

export default async function LoginPage() {
  // eingeloggte user auf startseite umleiten
  const username = await getUsername();
  if (username) {
    redirect('/');
  }

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-3xl font-bold">Sign in</h1>
      <p className="mt-2 text-muted-foreground">
        No account yet?{' '}
        <Link href="/register" className="underline">
          Sign up
        </Link>
      </p>
      <LoginForm />
    </main>
  );
}
