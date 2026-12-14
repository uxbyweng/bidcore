'use server';

import { redirect } from 'next/navigation';
import { ApiError, login } from '@/lib/api';
import { deleteSession, setSession } from '@/lib/session';

export type LoginState = {
  error: string | null;
  username: string;
};

export async function signIn(
  prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const usernameValue = formData.get('username');
  const passwordValue = formData.get('password');

  // ohne feld eingaben
  if (typeof usernameValue !== 'string' || typeof passwordValue !== 'string') {
    return { error: 'Please enter your username and password.', username: '' };
  }

  const username = usernameValue.trim();

  if (username === '' || passwordValue === '') {
    return { error: 'Please enter your username and password.', username };
  }

  try {
    const result = await login(username, passwordValue);
    await setSession(result.accessToken);
  } catch (error) {
    // falsches passwort
    if (
      error instanceof ApiError &&
      (error.status === 401 || error.status === 400)
    ) {
      return { error: 'Invalid username or password.', username };
    }

    // api nicht erreichbar
    return { error: 'Sign-in is not available later.', username };
  }

  redirect('/');
}

// abmelden: cookie löschen und zur startseite
export async function signOut() {
  await deleteSession();
  redirect('/');
}
