import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getCtaDestination } from '../src/config.ts';

test('CTA dummy tetap kosong; tujuan resmi menjadi tautan web yang aman', () => {
  assert.equal(getCtaDestination(''), null);
  assert.equal(getCtaDestination('https://example.com/demo?source=landing'), 'https://example.com/demo?source=landing');
  for (const value of ['', ' ', '#', '/login', 'invalid', 'javascript:alert(1)', 'data:text/html,test', 'https://user:secret@example.com']) {
    assert.equal(getCtaDestination(value), null);
  }
});
