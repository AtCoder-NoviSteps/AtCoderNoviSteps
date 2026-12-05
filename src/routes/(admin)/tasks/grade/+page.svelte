<script lang="ts">
  import HeadingOne from '#lib/components/HeadingOne.svelte';
  import AutoConfirmationAlerts from './_components/AutoConfirmationAlerts.svelte';
  import TaskGradeTable from './_components/TaskGradeTable.svelte';

  let { data } = $props();
</script>

<div class="container mx-auto w-5/6">
  <HeadingOne title="グレード管理" />

  <AutoConfirmationAlerts confirmations={data.confirmations} />

  <section>
    <TaskGradeTable title="一覧" tasks={data.tasks} />
  </section>
</div>
