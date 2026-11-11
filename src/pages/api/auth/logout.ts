// POST /api/auth/logout — cierra la sesión.
import type { APIRoute } from 'astro';
import { COOKIE_DEMO } from '../../../lib/auth';
import { usaSupabase } from '../../../lib/config';
import { supabaseServidor } from '../../../lib/supabase';

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  if (usaSupabase) {
    await supabaseServidor(request, cookies).auth.signOut();
  }
  cookies.delete(COOKIE_DEMO, { path: '/' });
  return redirect('/login', 303);
};
