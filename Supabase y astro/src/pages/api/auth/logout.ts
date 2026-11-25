// POST /api/auth/logout — cierra la sesión.
import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ redirect, locals }) => {
  await locals.sb.auth.signOut();
  return redirect('/login?salida=1', 303);
};
