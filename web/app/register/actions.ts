'use server';

import { redirect } from 'next/navigation';
import { ApiError, login, register } from '@/lib/api';
import { setSession } from '@/lib/session';

export type RegisterState = {
  error: string | null;
  username: string;
};

export async function signUp(
  _prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const usernameValue = formData.get('username');
  const passwordValue = formData.get('password');

  if (typeof usernameValue !== 'string' || typeof passwordValue !== 'string') {
    return { error: 'Please enter a username and a password.', username: '' };
  }

  const username = usernameValue.trim();

  // dieselben regeln wie in der api (register.dto.ts)
  if (username === '' || username.length > 40) {
    return { error: 'Username must be between 1 and 40 characters.', username };
  }
  if (passwordValue.length < 15 || passwordValue.length > 128) {
    return {
      error: 'Password must be between 15 and 128 characters.',
      username,
    };
  }

  try {
    await register(username, passwordValue);

    // direkt einloggen, damit neuer user nicht again tippen muss
    const result = await login(username, passwordValue);
    await setSession(result.accessToken);
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      return { error: 'This username is already taken.', username };
    }
    if (error instanceof ApiError && error.status === 400) {
      return { error: error.message, username };
    }
    return {
      error: 'Sign-up is not available right now. Please try again later.',
      username,
    };
  }

  redirect('/');
}
