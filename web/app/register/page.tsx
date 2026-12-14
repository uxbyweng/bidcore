import { AuthPageLayout } from '@/components/auth-page-layout';
import { redirectIfSignedIn } from '@/lib/session';
import { RegisterForm } from './register-form';

export default async function RegisterPage() {
  await redirectIfSignedIn();

  return (
    <AuthPageLayout
      title="Create an account"
      question="Already have an account?"
      linkText="Sign in"
      linkHref="/login"
    >
      <RegisterForm />
    </AuthPageLayout>
  );
}
