import type { Schedule } from '../types';
import { departmentCellClass } from '../utils/departmentColors';
import { CALENDAR_DAYS, TEACHING_PERIODS, formatTime12 } from '../utils/periods';
import type { FreeSlot } from '../utils/timetableFree';

type Props = {
  schedules: Schedule[];
  variant: 'faculty' | 'student';
  /** Faculty booking: click handler for a free cell */
  onBookFree?: (slot: FreeSlot) => void;
};

export function SectionTimetableGrid({ schedules, variant, onBookFree }: Props) {
  const gridMap = new Map<string, Schedule[]>();
  for (const sch of schedules) {
    const key = `${sch.dayOfWeek}|${sch.startTime}`;
    const prev = gridMap.get(key) ?? [];
    prev.push(sch);
    gridMap.set(key, prev);
  }

  const freeSlotFromCell = (day: string, slot: (typeof TEACHING_PERIODS)[number]): FreeSlot => ({
    dayOfWeek: day,
    startTime: slot.startTime,
    endTime: slot.endTime,
    periodLabel: slot.label,
  });

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[720px] border-collapse text-left text-xs">
        <thead>
          <tr>
            <th className="border border-slate-200 bg-slate-100 px-2 py-2 font-semibold text-slate-700">
              Time
            </th>
            {CALENDAR_DAYS.map((d) => (
              <th
                key={d}
                className="border border-slate-200 bg-slate-100 px-2 py-2 font-semibold text-slate-700"
              >
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TEACHING_PERIODS.map((slot) => (
            <tr key={slot.startTime}>
              <td className="border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-medium text-slate-600">
                {formatTime12(slot.startTime)}–{formatTime12(slot.endTime)}
              </td>
              {CALENDAR_DAYS.map((day) => {
                const items = gridMap.get(`${day}|${slot.startTime}`) ?? [];
                const isFree = items.length === 0;
                const freeMeta = freeSlotFromCell(day, slot);
                return (
                  <td
                    key={`${day}-${slot.startTime}`}
                    className={`border align-top p-1 min-h-[3rem] ${
                      isFree
                        ? variant === 'faculty'
                          ? 'border-emerald-200 bg-emerald-50/50'
                          : 'border-slate-100 bg-slate-50/80'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="flex flex-col gap-1">
                      {isFree ? (
                        <div className="flex flex-col gap-1">
                          <span
                            className={`inline-flex w-fit rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                              variant === 'faculty'
                                ? 'bg-emerald-100 text-emerald-900 ring-1 ring-emerald-200'
                                : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
                            }`}
                          >
                            Free period
                          </span>
                          {variant === 'faculty' && onBookFree && (
                            <button
                              type="button"
                              onClick={() => onBookFree(freeMeta)}
                              className="rounded-md bg-indigo-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-indigo-700"
                            >
                              Request slot
                            </button>
                          )}
                        </div>
                      ) : (
                        items.map((sch) => (
                          <div
                            key={sch._id}
                            className={`rounded px-2 py-1.5 text-[11px] font-semibold leading-tight text-white shadow ${departmentCellClass(
                              sch.faculty?.department ?? 'General'
                            )}`}
                          >
                            {sch.course?.courseCode}
                            <span className="mt-0.5 block text-[10px] font-normal opacity-90">
                              {sch.faculty?.name}
                            </span>
                            <span className="mt-0.5 block text-[10px] font-normal opacity-90">
                              {sch.room?.building} {sch.room?.roomNumber}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
