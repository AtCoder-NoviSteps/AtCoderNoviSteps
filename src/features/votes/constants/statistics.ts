/**
 * Minimum votes to compute and store the median for a confirmed-grade task.
 * Used for the relative evaluation badge (++/+/±0/-/--).
 */
export const MIN_VOTES_FOR_STATISTICS = 3;

/**
 * Minimum votes to compute and store the median for a PENDING task.
 * Used for the provisional grade display (暫定グレード).
 */
export const MIN_VOTES_FOR_PROVISIONAL_GRADE = 1;

/** Minimum distinct votes for a pending task's grade to become official. */
export const MIN_VOTES_FOR_AUTO_CONFIRMATION = 3;
