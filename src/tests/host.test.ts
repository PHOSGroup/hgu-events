import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dateRange, isPastEvent, slugFromHost } from '../lib/host.ts';
import { allow } from '../lib/rate-limit.ts';

const ROOT = 'events.humblegroupusa.com';

test('slugFromHost: index vs show vs junk', () => {
  assert.equal(slugFromHost('events.humblegroupusa.com', ROOT), null);
  assert.equal(slugFromHost('expo-west-2027.events.humblegroupusa.com', ROOT), 'expo-west-2027');
  assert.equal(slugFromHost('Expo-West-2027.EVENTS.humblegroupusa.com:443', ROOT), 'expo-west-2027');
  for (const bad of ['a.b.events.humblegroupusa.com', '-x.events.humblegroupusa.com', 'evil.com', 'xevents.humblegroupusa.com', '', undefined, null]) assert.equal(slugFromHost(bad as string, ROOT), null, String(bad));
});

test('isPastEvent / dateRange', () => {
  assert.equal(isPastEvent('2027-03-02', '2027-03-06', '2027-03-06'), false);
  assert.equal(isPastEvent('2027-03-02', '2027-03-06', '2027-03-07'), true);
  assert.equal(dateRange('2027-03-02', '2027-03-06'), 'March 2–6, 2027');
  assert.equal(dateRange('2027-03-30', '2027-04-02'), 'Mar 30 – Apr 2, 2027');
  assert.equal(dateRange('2027-05-18', null), 'May 18, 2027');
});

test('allow: limits per key within the window', () => {
  const t = 1_000_000;
  for (let i = 0; i < 3; i++) assert.equal(allow('k', 3, 1000, t + i), true);
  assert.equal(allow('k', 3, 1000, t + 10), false);
  assert.equal(allow('other', 3, 1000, t + 10), true);
  assert.equal(allow('k', 3, 1000, t + 5000), true);
});
