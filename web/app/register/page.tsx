import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getUsername } from '@/lib/session';
import { RegisterForm } from './register-form';

export default async function RegisterPage() {
  // wer schon eingeloggt ist, braucht kein neues konto
  const username = await getUsername();
  if (username) {
    redirect('/');
  }

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-3xl font-bold">Create an account</h1>
      <p className="mt-2 text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="underline">
          Sign in
        </Link>
      </p>
      <RegisterForm />
    </main>
  );
}
