import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {
  buildCourseOptions,
  buildRutaChoiceOptions,
  buildRutaQuestion,
  buildWeeklyQuestions,
  calcStars,
  computeNextReviewState,
  computeStatsSummary,
  formatDateKey,
  formatDuration,
  genCourseProblem,
  genMentalProblem,
  getDueTemas,
  getMasteryStatus,
  mergeSavedErrors,
  shuffleArray,
} from './quizEngine.ts';
import { generateStandaloneHtml } from './standaloneHtml.ts';

describe('quizEngine pure calculations', () => {
  it('calcStars scores 1 to 5 stars according to thresholds', () => {
    const min = { acc: 80, rpm: 6, obj: 12 };
    assert.equal(calcStars(98, 12, min), 5);
    assert.equal(calcStars(95, 9, min), 4);
    assert.equal(calcStars(80, 6, min), 3);
    assert.equal(calcStars(70, 5.2, min), 2);
    assert.equal(calcStars(40, 2, min), 1);
  });

  it('shuffleArray preserves elements without mutating input array', () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffleArray(input);
    assert.deepEqual(input, [1, 2, 3, 4, 5]);
    assert.deepEqual([...out].sort((a, b) => a - b), [1, 2, 3, 4, 5]);
  });

  it('generates valid math problems for mental, neg, sum, t2, and t1', () => {
    for (let i = 0; i < 25; i++) {
      const m = genMentalProblem();
      assert.equal(typeof m.ans, 'number');
      assert.ok(m.q.endsWith('= ?'));

      const neg = genCourseProblem('neg');
      assert.equal(typeof neg.ans, 'number');

      const t2 = genCourseProblem('t2');
      assert.equal(t2.ans % 2, 0);

      const r = buildRutaQuestion('t1', 12);
      assert.ok(r.a >= 2 && r.a <= 120);
      assert.ok(r.h.length > 5);
    }
  });

  it('builds 4 unique choice options containing the true answer', () => {
    const opts = buildRutaChoiceOptions(14);
    assert.equal(opts.length, 4);
    assert.equal(new Set(opts).size, 4);
    assert.ok(opts.includes(14));

    const negOpts = buildCourseOptions('neg', -5);
    assert.equal(negOpts.length, 4);
    assert.equal(new Set(negOpts).size, 4);
    assert.ok(negOpts.includes(-5));
  });

  it('builds 20 weekly test questions with valid answer in options', () => {
    const qs = buildWeeklyQuestions();
    assert.equal(qs.length, 20);
    for (const q of qs) {
      assert.equal(q.opts.length, 4);
      assert.ok(q.opts.map(String).includes(String(q.ans)));
    }
  });

  it('evaluates mastery status and due spaced reviews accurately', () => {
    const now = Date.UTC(2026, 11, 14, 12, 0, 0);
    assert.equal(getMasteryStatus(undefined, now).label, 'Sin aprender');
    assert.equal(
      getMasteryStatus({ steps: {}, errs: [], passedAt: now - 864e5, nextReview: now + 864e5, lastStars: 5 }, now).label,
      'Fuerte',
    );
    assert.equal(
      getMasteryStatus({ steps: {}, errs: [], passedAt: now - 864e5, nextReview: now + 864e5, lastStars: 3 }, now).label,
      'Medio',
    );
    assert.equal(
      getMasteryStatus({ steps: {}, errs: [], passedAt: now - 5 * 864e5, nextReview: now - 4 * 864e5, lastStars: 5 }, now).label,
      'Por repasar',
    );

    const due = getDueTemas(
      {
        t1: { steps: {}, errs: [], passedAt: now - 2 * 864e5, nextReview: now - 1000, lastStars: 4 },
      },
      now,
    );
    assert.deepEqual(due, ['t1']);
  });

  it('advances spaced repetition interval on pass and resets on fail', () => {
    const now = 1_700_000_000_000;
    const pass1 = computeNextReviewState(0, true, now);
    assert.equal(pass1.revIdx, 1);
    assert.equal(pass1.nextReview, now + 3 * 864e5);

    const fail = computeNextReviewState(3, false, now);
    assert.equal(fail.revIdx, 0);
    assert.equal(fail.nextReview, now + 1 * 864e5);
  });

  it('deduplicates saved errors and caps at 15', () => {
    const incoming = Array.from({ length: 18 }, (_, i) => ({
      q: `2 × ${i + 1} = ?`,
      a: 2 * (i + 1),
      h: 'doble',
    }));
    const merged = mergeSavedErrors([{ q: '2 × 1 = ?', a: 2, h: 'doble' }], incoming);
    assert.equal(merged.length, 15);
    assert.equal(merged[0].q, '2 × 4 = ?');
  });

  it('computes stats summary, streak, and formatted durations', () => {
    assert.equal(formatDuration(125), '2m 05s');
    assert.equal(formatDuration(3665), '1h 01m');

    const now = new Date(2026, 11, 14, 15, 0, 0).getTime();
    const yesterday = now - 864e5;
    const stats = computeStatsSummary(
      [
        { ts: yesterday, tema: 't1', step: 'intro', kind: 'teoria', secs: 60 },
        { ts: now, tema: 't1', step: 'test', kind: 'intento', secs: 120, pass: true, acc: 95, rpm: 10, stars: 4 },
      ],
      { t1: { steps: {}, errs: [], passedAt: now, nextReview: now + 864e5, lastStars: 4 } },
      [{ date: '14/12', score: 17, fails: [] }],
      now,
    );
    assert.equal(stats.okSecs, 120);
    assert.equal(stats.learnSecs, 60);
    assert.equal(stats.totalSecs, 180);
    assert.equal(stats.streak, 2);
    assert.equal(stats.approvedCount, 1);
    assert.equal(stats.approvedToday, 1);
    assert.equal(stats.labels.length, 14);
    assert.equal(formatDateKey(now), '2026-12-14');
  });
});

describe('standaloneHtml output', () => {
  it('generates valid single-block HTML with syntactically valid JS and fixed REVD', () => {
    const html = generateStandaloneHtml();
    assert.ok(html.startsWith('<!DOCTYPE html>'));
    assert.ok(html.trimEnd().endsWith('</html>'));
    assert.ok(!html.includes('claude:search'));
    assert.ok(html.includes('const REVD = [1, 3, 7, 14, 30];'));
    assert.ok(html.includes('Cálculo Mental y Base Numérica'));
    assert.ok(html.includes('Caída del bloque socialista, globalización y mundo contemporáneo'));

    const match = html.match(/<script>([\s\S]*)<\/script>/);
    assert.ok(match, 'HTML must contain inline script');
    // Verify JS parses cleanly without syntax errors
    new vm.Script(match[1]);
  });
});
