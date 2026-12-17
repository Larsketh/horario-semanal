import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DAY_COLUMNS,
  PLAN_MONTHS,
  SCHEDULE_ROWS,
  TEMARIO_DATA,
  formatClock12h,
  getActiveScheduleState,
  getCourseTopics,
  getMorningProgressSummary,
  getTemarioProgressSummary,
} from './scheduleData.ts';

describe('scheduleData pure functions', () => {
  it('defines 17 schedule rows with 7 day cells each', () => {
    assert.equal(DAY_COLUMNS.length, 7);
    assert.equal(SCHEDULE_ROWS.length, 17);
    for (const row of SCHEDULE_ROWS) {
      assert.equal(row.cells.length, 7, `Row ${row.label} should have 7 day cells`);
    }
  });

  it('defines 9 UNI plan months and 13 master syllabus stages totaling exactly 350 sequential steps', () => {
    assert.equal(PLAN_MONTHS.length, 9);
    assert.equal(TEMARIO_DATA.length, 13);

    const allSteps = TEMARIO_DATA.flatMap((course) => getCourseTopics(course).map((item) => item.step));
    assert.equal(allSteps.length, 350);
    for (let idx = 0; idx < 350; idx++) {
      assert.equal(allSteps[idx], idx + 1, `Expected step ${idx + 1}, got ${allSteps[idx]}`);
    }

    const summary = getTemarioProgressSummary({ step_1: 1, step_52: 1, step_350: 1 });
    assert.equal(summary.done, 3);
    assert.equal(summary.total, 350);
    assert.equal(summary.pct, 1);
  });

  it('computes active slot during daytime and carries over before 7:00 AM', () => {
    // Monday (1) at 08:15 AM -> colIndex 0, row start 480
    const mondayMorning = new Date(2026, 11, 14, 8, 15, 0);
    const s1 = getActiveScheduleState(mondayMorning);
    assert.equal(s1.jsDay, 1);
    assert.equal(s1.colIndex, 0);
    assert.equal(s1.activeRowStart, 480);

    // Tuesday (2) at 02:00 AM -> treated as Monday (1) sleep block (start 1350)
    const tuesdayLateNight = new Date(2026, 11, 15, 2, 0, 0);
    const s2 = getActiveScheduleState(tuesdayLateNight);
    assert.equal(s2.jsDay, 1);
    assert.equal(s2.colIndex, 0);
    assert.equal(s2.activeRowStart, 1350);

    // Sunday (0) at 17:30 -> colIndex 6, row start 1020
    const sundayAfternoon = new Date(2026, 11, 20, 17, 30, 0);
    const s3 = getActiveScheduleState(sundayAfternoon);
    assert.equal(s3.jsDay, 0);
    assert.equal(s3.colIndex, 6);
    assert.equal(s3.activeRowStart, 1020);
  });

  it('formats 12-hour clock cleanly and computes 9-step morning progress', () => {
    const noon = new Date(2026, 11, 14, 12, 5, 9);
    const clk = formatClock12h(noon);
    assert.equal(clk.time, '12:05:09 PM');

    const prog = getMorningProgressSummary({
      t2: { g1: true, g2: true, ex: false },
      sum: { g1: false, g2: false, ex: false },
      neg: { g1: true, g2: false, ex: false },
      mental: { g1: true, g2: true, ex: true },
    });
    assert.equal(prog.done, 6);
    assert.equal(prog.total, 9);
    assert.equal(prog.pct, 67);
  });
});
