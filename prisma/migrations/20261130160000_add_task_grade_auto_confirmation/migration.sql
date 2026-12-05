CREATE TABLE "task_grade_auto_confirmation" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "grade" "TaskGrade" NOT NULL,
    "confirmedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "acknowledgedAt" TIMESTAMP(3),

    CONSTRAINT "task_grade_auto_confirmation_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "task_grade_auto_confirmation_grade_check" CHECK ("grade" <> 'PENDING')
);

CREATE INDEX "task_grade_auto_confirmation_acknowledgedAt_confirmedAt_idx"
    ON "task_grade_auto_confirmation"("acknowledgedAt", "confirmedAt");

CREATE INDEX "task_grade_auto_confirmation_taskId_idx"
    ON "task_grade_auto_confirmation"("taskId");

ALTER TABLE "task_grade_auto_confirmation"
    ADD CONSTRAINT "task_grade_auto_confirmation_taskId_fkey"
    FOREIGN KEY ("taskId") REFERENCES "task"("task_id") ON DELETE CASCADE ON UPDATE CASCADE;
