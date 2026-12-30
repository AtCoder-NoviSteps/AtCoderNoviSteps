import { redirect } from '@sveltejs/kit';
import { resolve } from '$app/paths';

import { PERMANENT_REDIRECT } from '#lib/constants/http-response-status-codes.js';

export function load() {
  redirect(PERMANENT_REDIRECT, resolve('/problems/difficulty'));
}
