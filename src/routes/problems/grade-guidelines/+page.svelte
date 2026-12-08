<script lang="ts">
  import ProblemListNavigation from '#features/tasks/components/ProblemListNavigation.svelte';
  import HeadingOne from '#lib/components/HeadingOne.svelte';
  import GradeGuidelineTable from '#lib/components/TaskGrades/GradeGuidelineTable.svelte';
</script>

<div class="container mx-auto w-5/6">
  <HeadingOne title="一覧表" />
  <ProblemListNavigation current="guidelines" />
  <GradeGuidelineTable />
</div>
