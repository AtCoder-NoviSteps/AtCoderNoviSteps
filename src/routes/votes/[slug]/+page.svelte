<script lang="ts">
  import { enhance } from '$app/forms';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { Button, Tooltip } from 'flowbite-svelte';
  import FlaskConical from '@lucide/svelte/icons/flask-conical';
  import GradeLabel from '#lib/components/GradeLabel.svelte';
  import RelativeEvaluationBadge from '#features/votes/components/RelativeEvaluationBadge.svelte';

  import { addContestNameToTaskIndex } from '#lib/contests/index.js';
  import { TaskGrade } from '#lib/types/task.js';
  import {
    getTaskGradeLabel,
    getTaskUrl,
    getTaskGradeColor,
    removeTaskIndexFromTitle,
    toChangeTextColorIfNeeds,
  } from '#lib/utils/task.js';

  import VoteDonutChart from '#features/votes/components/VoteDonutChart.svelte';
  import {
    qGrades,
    dGrades,
    gradeDisplayModeLabels,
    resolveDisplayGrade,
  } from '#features/votes/utils/grade_options.js';
  import { MIN_VOTES_FOR_PROVISIONAL_GRADE } from '#features/votes/constants/statistics.js';

  import { EDIT_PROFILE_PAGE } from '#lib/constants/navbar-links.js';
  import { buildLoginPath } from '#features/auth/utils/login.js';
  import { buildSignupPath } from '#features/auth/utils/signup.js';

  let { data } = $props();

  const redirectTo = page.url.pathname;

  const editProfileHref = `${resolve(EDIT_PROFILE_PAGE)}?tab=atcoder`;

  const totalVotes = $derived(
    data.counters ? data.counters.reduce((sum, c) => sum + c.count, 0) : 0,
  );

  const displayGrade = $derived(resolveDisplayGrade(data.task.grade, data.stats?.grade));
</script>

<div class="container mx-auto w-5/6 max-w-2xl">
  <div class="flex items-center gap-3 py-6 mb-2">
    {#if data.stats && data.task.grade === TaskGrade.PENDING}
      <span
        id="flask-icon"
        class="cursor-help text-gray-500 dark:text-gray-400"
        role="img"
        aria-label="暫定グレード"
      >
        <FlaskConical class="w-5 h-5" aria-hidden="true" />
      </span>
      <Tooltip triggeredBy="#flask-icon" placement="bottom">
        {
          MIN_VOTES_FOR_PROVISIONAL_GRADE
        }票以上集まると中央値を暫定グレードとして表示します。一覧表と問題集では「{
          gradeDisplayModeLabels.vote
        }」を選ぶと確認できます。
      </Tooltip>
    {/if}
    <div class="relative inline-block">
      <GradeLabel taskGrade={displayGrade} />
      {#if data.task.grade !== TaskGrade.PENDING && data.stats?.grade}
        <RelativeEvaluationBadge
          officialGrade={data.task.grade}
          medianGrade={data.stats.grade}
          badgeId="relative-eval-{data.task.task_id}"
        />
      {/if}
    </div>
    <div class="flex min-w-0 flex-wrap items-baseline gap-x-3">
      <h1 class="max-w-full text-3xl font-normal truncate dark:text-white">
        <a
          href={getTaskUrl(data.task.contest_id, data.task.task_id)}
          rel="noopener noreferrer external"
          target="_blank"
          class="hover:underline"
        >
          {removeTaskIndexFromTitle(data.task.title, data.task.task_table_index)}
        </a>
      </h1>
      <p class="text-gray-500 dark:text-gray-400">
        {addContestNameToTaskIndex(
          data.task.contest_id,
          data.task.task_table_index,
          data.task.task_id,
        )}
      </p>
    </div>
  </div>

  <!-- 投票UI -->
  {#if data.myVote?.voted}
    <!-- 投票済み → 統計表示 -->
    <div class="mb-6">
      <!-- 投票変更フォーム -->
      <div class="mb-4">
        {@render voteForm()}
      </div>

      <!-- 分布グラフ -->
      <VoteDonutChart
        counters={data.counters ?? []}
        {totalVotes}
        medianGrade={data.stats?.grade ?? null}
        votedGrade={data.myVote?.grade ?? null}
      />
    </div>
  {:else if data.isLoggedIn && !data.isAtCoderVerified}
    <!-- ログイン済み・未認証 → 認証誘導 -->
    <div
      class="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg p-4 mb-4"
    >
      <p class="text-yellow-800 dark:text-yellow-200 font-medium mb-2">
        投票するにはAtCoderアカウントの認証が必要です。
      </p>
      <Button href={editProfileHref} color="yellow" size="sm">AtCoderアカウントを認証する</Button>
    </div>
  {:else if data.isLoggedIn}
    <!-- 未投票・ログイン済み・認証済み → 投票フォーム -->
    <p class="text-gray-600 dark:text-gray-300 mb-4">
      この問題のグレードを投票してください。投票後に集計結果を確認できます。
    </p>
    {@render voteForm()}
  {:else}
    <!-- 未ログイン -->
    <p class="text-gray-600 dark:text-gray-300 mb-4">投票するにはログインが必要です。</p>
    <div class="flex gap-3">
      <Button href={buildLoginPath(redirectTo)} color="primary">ログイン</Button>
      <Button href={buildSignupPath(redirectTo)} color="alternative">アカウント作成</Button>
    </div>
  {/if}
</div>

{#snippet voteForm()}
  <form method="POST" action="?/voteAbsoluteGrade" {@attach enhance()}>
    <input type="hidden" name="taskId" value={data.task.task_id} />
    <div class="flex flex-col gap-2">
      {#each [qGrades, dGrades] as row, i (i)}
        <div class="flex flex-wrap gap-2">
          {#each row as grade (grade)}
            <button
              name="grade"
              value={grade}
              type="submit"
              class="w-12 py-1.5 rounded-md text-sm font-medium border transition-opacity text-center
                {grade === TaskGrade.D6
                ? 'text-white shadow-md shadow-amber-900/80 ring-2 ring-amber-300/50 font-bold drop-shadow relative overflow-hidden'
                : toChangeTextColorIfNeeds(getTaskGradeLabel(grade))}
                {data.myVote?.grade === grade
                ? 'ring-2 ring-offset-1 ring-gray-600 dark:ring-gray-300'
                : 'opacity-80 hover:opacity-100'}"
              style={
                grade === TaskGrade.D6
                  ? 'background-image: linear-gradient(to bottom right, var(--color-atcoder-D6), rgb(120, 113, 108), rgb(217, 119, 6)); border-color: var(--color-atcoder-D6);'
                  : `background-color: ${getTaskGradeColor(grade)}; border-color: ${getTaskGradeColor(grade)};`
              }
            >
              {getTaskGradeLabel(grade)}
            </button>
          {/each}
        </div>
      {/each}
    </div>
  </form>
{/snippet}
