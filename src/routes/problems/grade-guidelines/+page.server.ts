import { redirect } from '@sveltejs/kit';

import { PERMANENT_REDIRECT } from '#lib/constants/http-response-status-codes.js';
import { GRADE_CRITERIA_SECTION } from '#lib/constants/navbar-links.js';

export function load() {
  redirect(PERMANENT_REDIRECT, GRADE_CRITERIA_SECTION);
}
