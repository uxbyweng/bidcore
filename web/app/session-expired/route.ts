import { redirect } from 'next/navigation';
import { deleteSession } from '@/lib/session';

// GET /session-expired
// api hat token abgelehnt -> cookie löschen, dann zum login
// cookie löschen geht nur hier (route handler), nicht beim rendern einer seite
export async function GET() {
  await deleteSession();
  redirect('/login');
}
