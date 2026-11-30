import { PrismaClient, TaskGrade } from '@prisma/client';
import { expect, test } from '@playwright/test';

import { loginAsAdmin } from './helpers/auth';

const prisma = new PrismaClient();
const taskId = 'abc422_a';

test.afterAll(async () => {
  await prisma.$disconnect();
});

test('shows the confirmed task and grade after reload until an admin acknowledges it', async ({
  page,
}) => {
  const notification = await prisma.taskGradeAutoConfirmation.create({
    data: { taskId, grade: TaskGrade.Q7 },
  });

  try {
    await loginAsAdmin(page);
    await page.goto('/tasks/grade');
    await page.reload();

    const alert = page.getByRole('alert').filter({ hasText: '運営グレードの自動確定' });
    const entry = alert.getByRole('listitem').filter({
      has: page.getByRole('link', { name: taskId, exact: true }),
    });

    await expect(entry).toContainText('7Q');
    await entry.getByRole('button', { name: '確認' }).click();
    await expect(entry).toHaveCount(0);

    await page.reload();
    await expect(entry).toHaveCount(0);
  } finally {
    await prisma.taskGradeAutoConfirmation.deleteMany({ where: { id: notification.id } });
  }
});
