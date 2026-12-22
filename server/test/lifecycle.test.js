import test from 'node:test';
import assert from 'node:assert/strict';
import { canTransition, summarize } from '../src/services/lifecycle.js';
test('status state machine permits only forward transitions', () => {
  for (const [a,b] of [['pending','in_progress'],['in_progress','successful'],['in_progress','failed']]) assert.equal(canTransition(a,b),true);
  for (const [a,b] of [['pending','successful'],['successful','failed'],['failed','in_progress'],['in_progress','pending'],['pending','pending']]) assert.equal(canTransition(a,b),false);
});
test('analytics uses completed releases and UTC creation dates', () => {
  const date = new Date('2026-12-22T15:00:00Z');
  const data = summarize(2,[{status:'successful',createdAt:date},{status:'failed',createdAt:date},{status:'pending',createdAt:date}],date);
  assert.equal(data.successRate,50);assert.equal(data.total,3);assert.equal(data.days.at(-1).successful,1);
  assert.equal(summarize(0,[],date).successRate,null);
});
