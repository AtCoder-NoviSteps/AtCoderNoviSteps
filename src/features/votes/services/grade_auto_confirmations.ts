import prisma from '#lib/server/database.js';
import type { GradeAutoConfirmations } from '#features/votes/types/grade_auto_confirmation.js';

export async function getUnacknowledgedGradeAutoConfirmations(): Promise<GradeAutoConfirmations> {
  return prisma.taskGradeAutoConfirmation.findMany({
    where: { acknowledgedAt: null },
    orderBy: [{ confirmedAt: 'desc' }, { id: 'desc' }],
    include: { task: { select: { title: true } } },
  });
}

export async function acknowledgeGradeAutoConfirmation(id: string): Promise<boolean> {
  const { count } = await prisma.taskGradeAutoConfirmation.updateMany({
    where: { id, acknowledgedAt: null },
    data: { acknowledgedAt: new Date() },
  });
  return count > 0;
}
