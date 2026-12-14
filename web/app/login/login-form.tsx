'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signIn, type LoginState } from './actions';

const initialState: LoginState = { error: null, username: '' };

export function LoginForm() {
  // state ()pending = läuft gerade)
  const [state, formAction, pending] = useActionState(signIn, initialState);

  let buttonText = 'Sign in';
  if (pending) {
    buttonText = 'Signing in…';
  }

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          name="username"
          autoComplete="username"
          required
          defaultValue={state.username}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={pending} className="w-full">
        {buttonText}
      </Button>
    </form>
  );
}
