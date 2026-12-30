---
description: SvelteKit routing and navigation patterns
paths:
  - 'src/routes/**'
  - 'src/**/*.svelte'
---

# SvelteKit Patterns

## Routes vs API Endpoints

- Page routes: use `redirect()` to navigate
- API routes (`+server.ts`): use `error()` — `redirect()` returns 3xx; `fetch` follows and gets HTML not JSON

## User-Provided Redirect Destinations

**SvelteKit 3's `redirect()` throws for a location outside the current origin unless `external` is passed**, so a hostile destination becomes a 500 instead of a safe fallback. If the redirect destination comes from user input (URL query params, form data), always validate with `isSameOriginRedirect(redirectTo, url.origin)` from `src/lib/utils/url.ts` and fall back to the default page.

## Internal Navigation: `resolve()`

All internal navigation must use `resolve()` from `$app/paths`. An argument starting with `/` is a route ID (groups such as `(admin)` are stripped, `[param]` is filled); otherwise it is a pathname without the leading slash. The type accepts only known route IDs and pathnames, optionally followed by `?…` or `#…` — never a plain `string`.

- **Parameterized** (preferred): `resolve('/workbooks/[slug]', { slug: workbook.slug })`
- **Static**: `resolve('/problems/difficulty')`, `resolve('/(admin)/tags')` — write the route ID including its group; no `@ts-expect-error`
- **With search/hash**: ``resolve(`/workbooks?${params}`)`` (concatenate inside, not outside); a URL builder returns a template literal type such as `` `/workbooks?${string}` `` so `resolve()` accepts it
- **Runtime pathname** (e.g. a prop holding `/signup?redirectTo=…`): the type cannot be proven, so add `@ts-expect-error` with the reason; this works only for group-less static paths
- **External**: no `resolve()`, use `rel="noreferrer external"`

## HTTP Cache Headers (`setHeaders`)

**Never set `s-maxage` / `stale-while-revalidate` on a route whose content varies by session.** Shared caches key on URL + method + the headers named by `Vary` (RFC 9111), so without `Vary: Cookie` an anonymous response is served to logged-in users (#3862).

- Setting the header only when logged out controls the write side, not delivery of an already-cached entry to a request with a session cookie.
- `Vary: Cookie` matches the whole header; with `_ga` present every returning visitor gets a unique key and the cache barely hits.
- The absence of `s-maxage` is not proof a shared cache won't store the response — RFC 9111 allows heuristic freshness without explicit directives. For session-dependent routes, set `private` or `no-store` explicitly rather than relying on omission; skip them only when the response genuinely doesn't depend on session.
- Estimate the saved invocations first. At this site's traffic the `/problems` header saved single-digit dollars a month and cost two weeks of a production bug.

## Form Data Validation

`formData.get()` returns `string | File | null`. Always validate before casting:

```typescript
// Bad: unsafe cast, null reaches DB layer
const taskId = data.get('taskId') as string;

// Good: validate first
const taskId = data.get('taskId');

if (typeof taskId !== 'string' || !taskId) return fail(...);
```

For enum fields:

```typescript
const gradeRaw = data.get('grade');

if (!(Object.values(TaskGrade) as string[]).includes(gradeRaw)) {
  return fail(BAD_REQUEST, { message: 'Invalid grade.' });
}

const grade = gradeRaw as TaskGrade; // Safe now
```

## Form Actions: `url` Parameter

Form action handlers receive the full `RequestEvent`, including `url`. Destructure it directly:

```typescript
export const actions = {
  default: async ({ request, locals, url }) => {
    const redirectTo = url.searchParams.get('redirectTo');
  },
};
```

`url` is guaranteed non-null. `new URL(request.url)` is an equivalent alternative but unnecessary when `url` is already available.

## Page Component Props

`+page.svelte` accepts only `data` and `form` props (`svelte/valid-prop-names-in-kit-pages`).

## load() Return Structure

Group domain model fields as objects with defaults absorbed at boundary:

```typescript
// Bad: scattered fields
export async function load() {
  return {
    username: user?.name ?? '',
    atcoderHandle: user?.atCoder?.handle ?? '',
    isValidated: user?.atCoder?.isValidated ?? false,
  };
}

// Good: grouped by model
export async function load() {
  return {
    username: user?.name ?? '',
    atCoderAccount: {
      handle: user?.atCoder?.handle ?? '',
      isValidated: user?.atCoder?.isValidated ?? false,
    },
  };
}
```

Consume with `$derived` in `+page.svelte` to sync after `load()` re-runs.

## Error Handling in load()

All async operations must be inside the try-catch block, not before it. Errors from async calls outside propagate unhandled.

**Exception:** Functions that throw `redirect()` or `error()` as control flow must be placed **before** the try-catch. A bare `catch` swallows them, silently disabling redirects and error responses.

## Auth Audit

When protecting one action (in `load()` or form actions), audit all others. Asymmetric guards are a critical vulnerability.

## success Flag & message Consistency

When action returns `success: false`, `message` and `message_type` must reflect failure. Contradicting flags are silent bugs:

```typescript
// Bad: success contradicts message
return { success: true, message: 'Failed to save' };

// Good
return { success: false, message: 'Failed to save' };
```

## navigating State

`navigating` from `$app/state` always exists (never null). Check idle: `navigating.from === null`. For cross-route navigation only: compare `navigating.from.route.id` with `navigating.to?.route.id` (same-route param changes have equal ids).
