import { useLocalStorage } from '#lib/stores/local_storage_helper.svelte.js';
import type { GradeDisplayMode } from '#features/votes/utils/grade_options.js';

export class GradeDisplayModeStore {
  #mode = $state<GradeDisplayMode>('official');
  private storage?: ReturnType<typeof useLocalStorage<unknown>>;

  get mode(): GradeDisplayMode {
    return this.#mode;
  }

  restore(): void {
    this.#mode = this.getStorage().value === 'vote' ? 'vote' : 'official';
  }

  setMode(mode: GradeDisplayMode): void {
    this.#mode = mode;
    try {
      this.getStorage().value = mode;
    } catch (error) {
      console.warn('Failed to save the grade display setting:', error);
    }
  }

  private getStorage() {
    return (this.storage ??= useLocalStorage<unknown>('grade_display_mode', 'official'));
  }
}

export const gradeDisplayModeStore = new GradeDisplayModeStore();
