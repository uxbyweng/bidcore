import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const COOKIE_NAME = 'bidcore_session';
const ONE_HOUR_IN_SECONDS = 60 * 60;

// token nach login speichern
export async function setSession(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true, // nicht per js im browser zugänglich
    sameSite: 'lax', // cookie nicht nach externmitgeschickt
    secure: process.env.NODE_ENV === 'production', // in produktion nur über https
    path: '/', // gilt für ganze app
    maxAge: ONE_HOUR_IN_SECONDS,
  });
}

// token lesen (oder undefined, wenn nicht eingeloggt)
export async function getToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(COOKIE_NAME);

  if (!cookie) {
    return undefined;
  }
  return cookie.value;
}

// token beim logout löschen
export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

// token inhalt
type TokenPayload = {
  sub: string;
  username: string;
  exp: number; // ablaufzeit in sek.
};

// username aus token lesen
// nur anzeige: signatur wird hier NICHT geprüft (secret kennt nur api)
export async function getUsername(): Promise<string | null> {
  const token = await getToken();
  if (!token) {
    return null;
  }

  // ein jwt hat drei teile: header.payload.signatur
  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  try {
    const json = Buffer.from(parts[1], 'base64url').toString();
    const payload = JSON.parse(json) as TokenPayload;

    // abgelaufen? exp in sek., Date.now() in millisek.
    if (payload.exp * 1000 < Date.now()) {
      return null;
    }

    return payload.username;
  } catch {
    // kein gültiges json -> wie nicht eingeloggt behandeln
    return null;
  }
}

// eingeloggte user auf startseite umleiten
export async function redirectIfSignedIn() {
  const username = await getUsername();
  if (username) {
    redirect('/');
  }
}

// gäste auf login-seite umleiten
export async function requireSignIn() {
  const username = await getUsername();
  if (!username) {
    redirect('/login');
  }
}
