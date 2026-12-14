import { AuthPageLayout } from '@/components/auth-page-layout';
import { redirectIfSignedIn } from '@/lib/session';
import { LoginForm } from './login-form';

export default async function LoginPage() {
  await redirectIfSignedIn();

  return (
    <AuthPageLayout
      title="Sign in"
      question="No account yet?"
      linkText="Sign up"
      linkHref="/register"
    >
      <LoginForm />
    </AuthPageLayout>
  );
}
