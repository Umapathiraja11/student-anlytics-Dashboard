/**
 * Official section timetable — 7 teaching periods + breaks in grid columns.
 * Times are 24h HH:mm for API + Mongo.
 */
export const TEACHING_PERIODS = [
  { period: 1, startTime: '08:45', endTime: '09:35', label: 'Period 1' },
  { period: 2, startTime: '09:35', endTime: '10:25', label: 'Period 2' },
  { period: 3, startTime: '10:50', endTime: '11:40', label: 'Period 3' },
  { period: 4, startTime: '11:40', endTime: '12:30', label: 'Period 4' },
  { period: 5, startTime: '12:30', endTime: '13:20', label: 'Period 5' },
  { period: 6, startTime: '14:20', endTime: '15:10', label: 'Period 6' },
  { period: 7, startTime: '15:10', endTime: '16:00', label: 'Period 7' },
];

/** 9 grid columns: indices 2 and 6 are breaks (no teaching). Maps column -> period index 0..6 */
export const GRID_COL_TO_PERIOD_INDEX = [0, 1, null, 2, 3, 4, null, 5, 6];

/** Mon–Sat official grid (subject codes / names as taught) */
export const OFFICIAL_GRID = [
  {
    dayOfWeek: 'Monday',
    cells: ['OS LAB', 'OS LAB', null, 'OS LAB', 'DBMS', 'MEFA', null, 'P&S', 'FLAT'],
  },
  {
    dayOfWeek: 'Tuesday',
    cells: ['P&S', 'MEFA', null, 'OS', 'FLAT', 'DBMS', null, 'US', 'US'],
  },
  {
    dayOfWeek: 'Wednesday',
    cells: ['DBMS', 'P&S', null, 'MEFA', 'OS', 'LCS', null, 'FLAT', 'FLAT'],
  },
  {
    dayOfWeek: 'Thursday',
    cells: ['MEFA', 'P&S', null, 'D T& I', 'D T& I', 'DBMS', null, 'OS', 'LCS'],
  },
  {
    dayOfWeek: 'Friday',
    cells: ['PP', 'PP', null, 'PP', 'PP', 'FLAT', null, 'DBMS', 'LCS'],
  },
  {
    dayOfWeek: 'Saturday',
    cells: ['OS', 'OS', null, 'MEFA', 'P&S', 'DBMS LAB', null, 'DBMS LAB', 'DBMS LAB'],
  },
];

export function teachingPeriodSlotList() {
  return TEACHING_PERIODS.map((p) => ({ startTime: p.startTime, endTime: p.endTime }));
}

/** Suggest slots: Mon–Sat */
export const SUGGEST_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
