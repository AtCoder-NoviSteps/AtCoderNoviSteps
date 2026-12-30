import { useLocalStorage } from '#lib/stores/local_storage_helper.svelte.js';

export class ContestGroupFilterOpenStore {
  #isOpen = $state(true);
  private storage?: ReturnType<typeof useLocalStorage<unknown>>;

  constructor(private readonly storageKey: string) {}

  get isOpen(): boolean {
    return this.#isOpen;
  }

  /** Call after mount: the server always renders the filter open. */
  restore(): void {
    this.#isOpen = this.getStorage().value !== false;
  }

  setOpen(isOpen: boolean): void {
    this.#isOpen = isOpen;

    try {
      this.getStorage().value = isOpen;
    } catch (error) {
      console.warn('Failed to save the contest filter state:', error);
    }
  }

  private getStorage() {
    return (this.storage ??= useLocalStorage<unknown>(this.storageKey, true));
  }
}

export const contestTableFilterOpenStore = new ContestGroupFilterOpenStore(
  'contest_table_filter_open',
);
export const difficultyFilterOpenStore = new ContestGroupFilterOpenStore('difficulty_filter_open');
