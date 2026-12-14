'use client';

import { useActionState, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signUp, type RegisterState } from './actions';

const initialState: RegisterState = { error: null, username: '' };
const MIN_PASSWORD_LENGTH = 15;

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(signUp, initialState);
  // fehler (client side)
  const [clientError, setClientError] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const password = formData.get('password');

    if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
      event.preventDefault(); // nicht absenden -> keine anfrage
      setClientError('Password must be at least 15 characters.');
      return;
    }

    setClientError(null);
  }

  // browser-fehler hat vorrang vor server-fehler
  let errorText = state.error;
  if (clientError) {
    errorText = clientError;
  }

  let buttonText = 'Create account';
  if (pending) {
    buttonText = 'Creating account…';
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      className="mt-6 space-y-4"
    >
      <div className="space-y-1.5">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          name="username"
          autoComplete="username"
          required
          maxLength={40}
          defaultValue={state.username}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          maxLength={128}
          aria-describedby="password-hint"
          aria-invalid={clientError !== null}
        />
        <p id="password-hint" className="text-sm text-muted-foreground">
          At least 15 characters. A short sentence works well.
        </p>
      </div>

      {errorText && (
        <p role="alert" className="text-sm text-destructive">
          {errorText}
        </p>
      )}

      <Button type="submit" disabled={pending} className="w-full">
        {buttonText}
      </Button>
    </form>
  );
}
