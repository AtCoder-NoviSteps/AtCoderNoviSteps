import { randomUUID } from 'node:crypto';
import { PrismaClient, TaskGrade } from '@prisma/client';
import { expect, test } from '@playwright/test';

import { loginAsAdmin, loginAsUser, loginAsVoteTester } from './helpers/auth';

const prisma = new PrismaClient();

test.afterAll(async () => {
  await prisma.$disconnect();
});

test('confirms the median on the third vote and keeps the alert until acknowledgement', async ({
  page,
}) => {
  const taskId = `abc999_${randomUUID()}`;
  const voteUrl = `/votes/${taskId}`;
  await prisma.task.create({
    data: {
      id: taskId,
      task_id: taskId,
      contest_id: 'abc999',
      task_table_index: 'A',
      title: 'Automatic grade confirmation test',
    },
  });

  try {
    const votes = [
      { login: loginAsAdmin, label: '9Q', expectedGrade: TaskGrade.PENDING },
      { login: loginAsUser, label: '7Q', expectedGrade: TaskGrade.PENDING },
      { login: loginAsVoteTester, label: '5Q', expectedGrade: TaskGrade.Q7 },
    ];

    for (const { login, label, expectedGrade } of votes) {
      await page.context().clearCookies();
      await login(page);
      await page.goto(voteUrl);
      await page.getByRole('button', { name: label, exact: true }).click();
      await expect(page.getByRole('img', { name: '投票分布円グラフ' })).toBeVisible();

      const task = await prisma.task.findUniqueOrThrow({ where: { task_id: taskId } });
      expect(task.grade).toBe(expectedGrade);
    }

    await page.context().clearCookies();
    await loginAsAdmin(page);
    await page.goto('/tasks/grade');
    await page.reload();

    const alert = page.getByRole('alert').filter({ hasText: '運営グレードの自動確定' });
    const entry = alert.getByRole('listitem').filter({
      has: page.getByRole('link', { name: taskId, exact: true }),
    });

    await expect(entry).toHaveCount(1);
    await expect(entry).toContainText('7Q');
    await entry.getByRole('button', { name: '確認' }).click();
    await expect(entry).toHaveCount(0);

    await page.reload();
    await expect(entry).toHaveCount(0);
  } finally {
    await prisma.task.delete({ where: { task_id: taskId } });
  }
});
