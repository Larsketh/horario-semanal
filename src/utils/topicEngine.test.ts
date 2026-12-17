import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { generateStandaloneHtml } from './standaloneHtml.ts';
import {
  getAllTemarioStepsFlat,
  getCourseWeekJumps,
  getLinkedInteractiveForStep,
  getNextPendingStepAfter,
  getWeekIndexForDate,
  getWeekScheduleSummary,
  makeSlotKey,
  makeWeeklyPinKey,
  resolveWeeklyTemarioSlots,
  TOTAL_SCHEDULE_WEEKS,
} from './temarioSchedule.ts';
import { sanitizeSchedulePins } from './storage.ts';
import {
  ALL_TOPIC_GUIDES,
  buildTopicQuiz,
  calcTopicStars,
  computeTopicNextReview,
  generateTopicQuestion,
  getDueTemarioSteps,
  getTopicLesson,
  mergeTopicSavedErrors,
} from './topicEngine.ts';

describe('topicEngine & 350-topic coverage', () => {
  it('provides lessons, 4-option questions, and 6-question quizzes for every step 1 to 350', () => {
    const flat = getAllTemarioStepsFlat();
    assert.equal(flat.length, 350);

    for (const item of flat) {
      const guide = ALL_TOPIC_GUIDES[item.step];
      assert.ok(guide, `Missing guide for step ${item.step}`);
      assert.ok(guide.s.length >= 15, `Short summary at step ${item.step}`);
      assert.ok(guide.r.length >= 10, `Short keyRule at step ${item.step}`);
      assert.ok(guide.e.length >= 2, `Expected >=2 examples at step ${item.step}`);

      const lesson = getTopicLesson(item.step);
      assert.equal(lesson.step, item.step);
      assert.ok(lesson.summary.length > 0 && lesson.keyRule.length > 0);

      const q = generateTopicQuestion(item.step);
      assert.ok(q.q.length > 3, `Invalid question at step ${item.step}`);
      assert.equal(q.opts.length, 4, `Expected 4 options at step ${item.step}`);
      assert.equal(new Set(q.opts).size, 4, `Expected 4 unique options at step ${item.step}`);
      assert.ok(q.opts.includes(q.ans), `Options missing answer at step ${item.step}`);

      const quiz = buildTopicQuiz(item.step, 6);
      assert.equal(quiz.length, 6, `Expected 6 quiz questions at step ${item.step}`);
      for (const qq of quiz) {
        assert.equal(qq.opts.length, 4);
        assert.ok(qq.opts.includes(qq.ans));
      }
    }
  });

  it('computes weekly index starting Monday Dec 14, 2026 and rotates all 350 steps in exact course order', () => {
    assert.equal(TOTAL_SCHEDULE_WEEKS, 56);
    assert.equal(getWeekIndexForDate(new Date(2026, 11, 10, 12, 0)), 0);
    assert.equal(getWeekIndexForDate(new Date(2026, 11, 14, 9, 0)), 0);
    assert.equal(getWeekIndexForDate(new Date(2026, 11, 20, 22, 0)), 0);
    assert.equal(getWeekIndexForDate(new Date(2026, 11, 21, 7, 0)), 1);
    assert.equal(getWeekIndexForDate(new Date(2026, 11, 28, 12, 0)), 2);
    assert.equal(getWeekIndexForDate(new Date(2027, 2, 22, 12, 0)), 14);
    assert.equal(getWeekIndexForDate(new Date(2029, 0, 1, 12, 0)), TOTAL_SCHEDULE_WEEKS - 1);

    const week1 = getWeekScheduleSummary(0);
    assert.equal(week1.weekNumber, 1);
    assert.equal(week1.dateRangeLabel, '14 – 20 dic 2026');
    assert.equal(week1.dayDates[0].shortDate, '14 dic');
    assert.equal(week1.stemRangeLabel, '#1–#5');
    assert.equal(week1.humRangeLabel, '#280–#284');

    const stemObserved: number[] = [];
    const humObserved: number[] = [];
    for (let w = 0; w < TOTAL_SCHEDULE_WEEKS; w++) {
      const slots = resolveWeeklyTemarioSlots({}, {}, w);
      for (let col = 0; col < 5; col++) {
        const stemSlot = slots[makeSlotKey(col, 480)];
        if (stemSlot.primaryStep) stemObserved.push(stemSlot.primaryStep.step);
        const humSlot = slots[makeSlotKey(col, 545)];
        if (humSlot.primaryStep) humObserved.push(humSlot.primaryStep.step);
      }
    }

    assert.deepEqual(
      stemObserved,
      Array.from({ length: 279 }, (_, i) => i + 1),
    );
    assert.deepEqual(
      humObserved,
      Array.from({ length: 71 }, (_, i) => 280 + i),
    );

    // Week 15 (index 14): #350 on Monday 9:05 AM, Tuesday 9:05 AM completed
    const week15 = resolveWeeklyTemarioSlots({}, {}, 14);
    assert.equal(week15[makeSlotKey(0, 545)].primaryStep?.step, 350);
    assert.equal(week15[makeSlotKey(1, 545)].mode, 'completed');
    assert.equal(week15[makeSlotKey(1, 545)].completedTrack, 'humanities');

    // Week 56 (index 55): #276-#279 Mon-Thu, Friday 8:00 AM completed
    const week56 = resolveWeeklyTemarioSlots({}, {}, 55);
    assert.equal(week56[makeSlotKey(3, 480)].primaryStep?.step, 279);
    assert.equal(week56[makeSlotKey(4, 480)].mode, 'completed');
    assert.equal(week56[makeSlotKey(4, 480)].completedTrack, 'stem');

    // Weekly completion badge keeps calendar slots aligned and pins stay scoped to their week
    const week1DoneStep1 = resolveWeeklyTemarioSlots({ step_1: 1 }, {}, 0);
    assert.equal(week1DoneStep1[makeSlotKey(0, 480)].primaryStep?.step, 1);
    assert.equal(week1DoneStep1[makeSlotKey(0, 480)].isCompleted, true);
    assert.deepEqual(
      week1DoneStep1[makeSlotKey(0, 975)].practiceSteps.map((s) => s.step),
      [1, 280],
    );

    const pinnedW0 = resolveWeeklyTemarioSlots(
      {},
      { [makeWeeklyPinKey(0, 0, 480)]: { step: 207 } },
      0,
    );
    assert.equal(pinnedW0[makeSlotKey(0, 480)].mode, 'manual');
    assert.equal(pinnedW0[makeSlotKey(0, 480)].primaryStep?.step, 207);
    assert.deepEqual(
      pinnedW0[makeSlotKey(0, 975)].practiceSteps.map((s) => s.step),
      [207, 280],
    );

    const week2Unpinned = resolveWeeklyTemarioSlots(
      {},
      { [makeWeeklyPinKey(0, 0, 480)]: { step: 207 } },
      1,
    );
    assert.equal(week2Unpinned[makeSlotKey(0, 480)].mode, 'auto');
    assert.equal(week2Unpinned[makeSlotKey(0, 480)].primaryStep?.step, 6);

    // Legacy un-scoped pins must not override Semana 1 Monday, and sanitizer removes accidental Monday Historia Universal pins
    const legacyIgnored = resolveWeeklyTemarioSlots({}, { '0-545': { step: 340 } }, 0);
    assert.equal(legacyIgnored[makeSlotKey(0, 545)].mode, 'auto');
    assert.equal(legacyIgnored[makeSlotKey(0, 545)].primaryStep?.step, 280);

    const sanitized = sanitizeSchedulePins(
      {
        '0-545': { step: 340 },
        'w0-0-545': { step: 340 },
        'w0-1-480': { step: 15 },
      },
      true,
    );
    assert.deepEqual(sanitized, { 'w0-1-480': { step: 15 } });

    const courseJumps = getCourseWeekJumps();
    assert.equal(courseJumps.length, 13);
    assert.equal(courseJumps[0].startWeekIdx, 0);
    assert.equal(courseJumps[12].startWeekIdx, 10);
  });

  it('computes stars, spaced repetition, error merging, due reviews, and next pending steps', () => {
    assert.equal(calcTopicStars(100, 7), 5);
    assert.equal(calcTopicStars(90, 4.5), 4);
    assert.equal(calcTopicStars(78, 2), 3);
    assert.equal(calcTopicStars(60, 5), 2);
    assert.equal(calcTopicStars(30, 2), 1);

    const now = 1_750_000_000_000;
    const rev0 = computeTopicNextReview(undefined, true, now);
    assert.equal(rev0.revIdx, 0);
    assert.equal(rev0.nextReview, now + 864e5);

    const rev1 = computeTopicNextReview(0, true, now);
    assert.equal(rev1.revIdx, 1);
    assert.equal(rev1.nextReview, now + 3 * 864e5);

    const merged = mergeTopicSavedErrors(
      [{ q: 'Q1', opts: ['1', '2', '3', '4'], ans: '1', hint: 'h', inputType: 'number' }],
      [{ q: 'Q2', opts: ['a', 'b', 'c', 'd'], ans: 'a', hint: 'h', inputType: 'choice' }],
    );
    assert.equal(merged.length, 2);

    const due = getDueTemarioSteps(
      {
        step_5: { errs: [], passedAt: now - 2 * 864e5, nextReview: now - 1000, lastStars: 4 },
        step_9: { errs: [], passedAt: now, nextReview: now + 864e5, lastStars: 5 },
      },
      now,
    );
    assert.deepEqual(due.map((d) => d.step), [5]);

    assert.equal(getLinkedInteractiveForStep(1)?.kind, 'ruta');
    assert.equal(getNextPendingStepAfter(1, 'stem', { step_1: 1, step_2: 1 })?.step, 3);
  });

  it('embeds all 350 topic guides, weekly calendar start 2026-12-14, and valid JS inside standaloneHtml', () => {
    const html = generateStandaloneHtml();
    assert.ok(html.includes('openTopicStudio'));
    assert.ok(html.includes('resolveWeeklySlots'));
    assert.ok(html.includes('Date.UTC(2026, 11, 14)'));
    assert.ok(html.includes('renderWeekBar'));
    assert.ok(html.includes('Pv = Pc + G'));
    assert.ok(html.includes('globalización'));
    assert.ok(html.includes('"350":'));

    const match = html.match(/<script>([\s\S]*)<\/script>/);
    assert.ok(match);
    new vm.Script(match[1]);
  });
});
