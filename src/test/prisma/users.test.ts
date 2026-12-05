import { Roles } from '@prisma/client';
import { expect, test } from 'vitest';

import { users } from '../../../prisma/users';

test('provides three distinct verified demo voters', () => {
  const demoVoters = users.filter((user) => user.atCoderHandle);

  expect(demoVoters).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ name: 'admin', role: Roles.ADMIN }),
      expect.objectContaining({ name: 'guest', role: Roles.USER }),
      expect.objectContaining({ name: 'vote_tester', role: Roles.USER }),
    ]),
  );
  expect(new Set(demoVoters.map((user) => user.atCoderHandle)).size).toBe(demoVoters.length);
});

test('keeps Alice available for unverified flows', () => {
  const alice = users.find((user) => user.name === 'Alice');

  expect(alice).toMatchObject({ name: 'Alice', role: Roles.USER });
  expect(alice?.atCoderHandle).toBeUndefined();
});
