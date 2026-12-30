---
description: Svelte component development rules
paths:
  - 'src/**/*.svelte'
  - 'src/lib/components/**'
  - 'src/lib/stores/**/*.svelte.ts'
---

# Svelte Components

## Runes (Required)

Use `$props()`, `$state()`, `$derived()`, `$effect()` in all components:

```svelte
<script lang="ts">
  interface Props {
    title: string;
    count?: number;
  }
  let { title, count = 0 }: Props = $props();
</script>
```

## File Naming

- Components: `PascalCase.svelte`
- Stores: `snake_case.svelte.ts`; class-based with `$state()`, singleton export
- Values persisted to `localStorage` or URL params are a contract: rename display labels freely, but changing a stored key/value (e.g. preset key `dps`) silently drops users' saved state. On load, validate the stored value against the current allowed set and fall back to the default (a stale key once crashed `TaskTable`)

## Props & Reactivity

- Pass **model objects**, not individual fields; derive computed values inside
- For `data.*` in `+page.svelte`: use `$derived` to sync after `load()` re-runs
- Use `$derived` for computed values over `$state` + `$effect`
- Capture state **before** first `await` for safe rollback

## `{#each}` Patterns

- Always key: `(item.id)` or `(i)`
- **Key MUST be unique per iteration** — if domain allows duplicates, use composite key. Trap: `task_id` alone repeats when a task appears in multiple contests; use `contest_id + '-' + task_id` (#3460, #3442)
- `(i)` is only safe when the list's order and length never change (e.g. a fixed split of a string into lines). For a mutable list — reorderable, insertable, or deletable — use a persistent unique ID or composite key; `(i)` there causes Svelte to reuse DOM/state across the wrong items after a mutation.
- Filter **before**, not inside with `{#if}`
- Use `{:else}` for empty lists

```svelte
{#each visibleItems as item (item.id)}
  <Row {item} />
{:else}
  <p>No items.</p>
{/each}
```

## Snippets vs Components

- **Snippet**: needs `$state` access, pure display, same-file; params require explicit type `{#snippet label(item: Item)}`
- **Component**: independent logic, >30 lines, multi-file reuse
- Define snippets at **top level** (outside tags)

**Context trap:** Snippets capture context at definition site, not render site. Never define a snippet outside a context provider (e.g. `<Tabs>`) and `{@render}` it inside — `TabItem` calls `getContext` on init and throws during HMR when `<Tabs>` is not in its ancestor chain. Place children directly inside the provider.

## Async/Abort Handling

When user can trigger same action multiple times, use `AbortController`:

1. New abort on each submission: `voteAbortController?.abort(); voteAbortController = new AbortController()`
2. Pass signal to fetches: `fetchMedian(taskId, signal)`
3. Validate `signal?.aborted` in `.then()` to silently drop intentional aborts

## SSR Safety

- No `crypto.randomUUID()` or `Math.random()` at component init (hydration mismatch)
- Derive IDs deterministically: `const id = item.task_id`
- Browser APIs: check `globalThis.location?.origin` before `browser` flag; warn only as last resort

## Flowbite Svelte

Import from `flowbite-svelte`. Use Tailwind v4 `dark:` prefix. When copying button styles, check `color`, `size`, `class`. Omitting `color` applies Flowbite's filled blue default.

`ButtonGroup` uses `flex` internally (no wrap). For wrapping, use `<div class="flex flex-wrap gap-1">` with individual `Button` components.

## Lucide Icons

Import per icon: `import ArrowRight from '@lucide/svelte/icons/arrow-right'`. The package root re-exports all ~1,900 icons, so named imports from it slow builds and the dev server.

## Component Structure

- Extract conditional logic to private functions: `function isCrossRouteNavigation() { ... }`
- Move business logic to `_utils/` or `utils/` with tests
- Keep components thin: one responsibility

## Deprecated Template Syntax

Svelte 5.62+ warns on the left column, and `pnpm check` fails on warnings:

| Deprecated                               | Use instead                                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `use:enhance={submit}` from `$app/forms` | `{@attach enhance(submit)}`                                                                      |
| `use:enhance` from Superforms            | `{@attach fromAction(enhance)}`; with an argument, `{@attach fromAction(enhance, () => events)}` |
| `{@const name = value}`                  | `{const name = $derived(value)}` inside a block; without `$derived` the value does not update    |
| `class:name={active}`                    | `class={['base', active && 'name']}`                                                             |

When you need a derived value in both a `{#if}` condition and its body, declare it with `$derived` in `<script>` instead:

```typescript
// ✅ in <script>
let groupMetadata = $derived(store?.getMetadata());
```

```svelte
{#if groupMetadata?.title}
  <Heading>{groupMetadata.title}</Heading>
{/if}
```

This also avoids calling the getter twice per render.

## Reactive Data Pitfalls

- `let` captures initial value only; use `$derived` for derived/prop data
- Inside `$effect`, use `$store` syntax, not `get(store)` (bypasses reactivity)
- `$derived.by(() => { ... })` for multi-statement logic
