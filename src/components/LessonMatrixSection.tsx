import { Fragment, useMemo, useState } from 'react';
import {
  ALL_DIVISIONS,
  formatMSLabel,
  getTeamLessonDone,
  getTeamLessonRate,
  type Division,
  type LessonRecord,
  type TeamRecord,
} from '../types/dashboard';

interface LessonMatrixSectionProps {
  teams: TeamRecord[];
  lessons: LessonRecord[];
  onUpdateLessonDone: (
    team: TeamRecord,
    lessonCode: string,
    count: number,
    availableCodes: string[]
  ) => Promise<void>;
  onNotifyError: (msg: string) => void;
}

const DIVISION_ORDER: Record<Division, number> = {
  IVI: 0,
  HS: 1,
  Common: 2,
};

function getRateBadgeClasses(rate: number): string {
  if (rate >= 95) {
    return 'bg-[#15803D] text-white';
  }
  if (rate >= 80) {
    return 'bg-[#FACC15] text-[#1E293B]';
  }
  return 'bg-[#B91C1C] text-white';
}

function getDivisionTint(division: Division): string {
  if (division === 'IVI') return '#EEF2FF';
  if (division === 'HS') return '#ECFDF5';
  return '#FFF2E5';
}

function getSubtotalLabel(division: Division): string {
  if (division === 'Common') return 'COMMON TOTAL';
  return `${division} TOTAL`;
}

function formatWholePct(value: number): string {
  return `${Math.round(value)}%`;
}

export function LessonMatrixSection({
  teams,
  lessons,
  onUpdateLessonDone,
  onNotifyError,
}: LessonMatrixSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [divisionFilter, setDivisionFilter] = useState<'ALL' | Division>('ALL');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const availableLessons = useMemo(
    () =>
      lessons
        .filter((l) => l.available)
        .slice()
        .sort((a, b) => a.sortOrder - b.sortOrder || a.code.localeCompare(b.code)),
    [lessons]
  );

  const availableCodes = useMemo(
    () => availableLessons.map((l) => l.code),
    [availableLessons]
  );

  const filteredTeams = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return teams
      .filter((t) => {
        if (divisionFilter !== 'ALL' && t.division !== divisionFilter) return false;
        if (q) {
          const hay = `${t.name} ${t.division} ${t.group}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const dDiff = (DIVISION_ORDER[a.division] ?? 9) - (DIVISION_ORDER[b.division] ?? 9);
        if (dDiff !== 0) return dDiff;
        return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
      });
  }, [teams, searchQuery, divisionFilter]);

  const groupedByDivision = useMemo(() => {
    return ALL_DIVISIONS.map((div) => {
      const rows = filteredTeams.filter((t) => t.division === div);
      const totalHC = rows.reduce((sum, t) => sum + t.headcount, 0);
      const lessonTotals = availableLessons.map((lesson) => {
        const done = rows.reduce((sum, t) => sum + getTeamLessonDone(t, lesson.code), 0);
        const rate = totalHC > 0 ? Math.min(100, (done / totalHC) * 100) : 0;
        return { code: lesson.code, done, rate };
      });
      return { division: div, rows, totalHC, lessonTotals };
    }).filter((g) => g.rows.length > 0);
  }, [filteredTeams, availableLessons]);

  const grandTotals = useMemo(() => {
    const totalHC = filteredTeams.reduce((sum, t) => sum + t.headcount, 0);
    const lessonTotals = availableLessons.map((lesson) => {
      const done = filteredTeams.reduce((sum, t) => sum + getTeamLessonDone(t, lesson.code), 0);
      const rate = totalHC > 0 ? Math.min(100, (done / totalHC) * 100) : 0;
      return { code: lesson.code, done, rate };
    });
    return { totalHC, lessonTotals };
  }, [filteredTeams, availableLessons]);

  const clearDraft = (cellKey: string) => {
    setDrafts((prev) => {
      if (!(cellKey in prev)) return prev;
      const next = { ...prev };
      delete next[cellKey];
      return next;
    });
  };

  const commitCell = async (team: TeamRecord, lessonCode: string, rawValue: string) => {
    const cellKey = `${team.id}::${lessonCode}`;
    const trimmed = rawValue.trim();
    const currentDone = getTeamLessonDone(team, lessonCode);
    clearDraft(cellKey);

    if (trimmed === '' || trimmed === '-') {
      if (currentDone === 0) return;
      setBusyKey(cellKey);
      try {
        await onUpdateLessonDone(team, lessonCode, 0, availableCodes);
      } finally {
        setBusyKey(null);
      }
      return;
    }

    if (!/^\d+$/.test(trimmed)) {
      onNotifyError(`Enter a valid whole number between 0 and ${team.headcount}.`);
      return;
    }

    const parsed = Number(trimmed);
    if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > team.headcount) {
      onNotifyError(`${team.name}: count must be between 0 and ${team.headcount} (HC).`);
      return;
    }

    if (parsed === currentDone) return;

    setBusyKey(cellKey);
    try {
      await onUpdateLessonDone(team, lessonCode, parsed, availableCodes);
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <section className="bg-white rounded-2xl border border-[#E4E8F2] shadow-[0_5px_22px_rgba(25,42,71,0.05)] overflow-hidden">
      <div className="px-5 pt-5 pb-4 border-b border-[#E4E8F2] space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-bold text-[#202B41]">
              Lesson Completion Progress ({availableLessons.length > 0 ? `${formatMSLabel(availableLessons[0].code)}–${formatMSLabel(availableLessons[availableLessons.length - 1].code)}` : '0 lessons'})
            </h2>
            <p className="mt-0.5 text-[12px] text-[#64748B] tabular-nums">
              Showing {filteredTeams.length} of {teams.length} teams · Click any Done cell to update — rates and subtotals sync immediately
            </p>
          </div>

          {/* Accurate color legend matching the data table cells */}
          <div className="flex flex-wrap items-center gap-3 text-[11.5px] font-medium text-[#202B41] bg-[#F8F9FC] border border-[#E4E8F2] rounded-lg px-3 py-1.5 shrink-0">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-3.5 h-3.5 rounded-[3px] bg-[#B91C1C] shrink-0" />
              &lt; 80%
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-3.5 h-3.5 rounded-[3px] bg-[#FACC15] border border-amber-300 shrink-0" />
              80% – 94%
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-3.5 h-3.5 rounded-[3px] bg-[#15803D] shrink-0" />
              ≥ 95%
            </span>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search team..."
            aria-label="Search team in lesson matrix"
            className="px-3 py-1.5 text-[13px] rounded-lg border border-slate-300 bg-white text-[#202B41] w-56 focus:outline-none focus:ring-2 focus:ring-violet-400"
          />
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 overflow-x-auto">
            {(['ALL', ...ALL_DIVISIONS] as const).map((div) => {
              const label =
                div === 'ALL'
                  ? `All (${teams.length})`
                  : `${div} (${teams.filter((t) => t.division === div).length})`;
              const active = divisionFilter === div;
              return (
                <button
                  key={div}
                  type="button"
                  onClick={() => setDivisionFilter(div)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {availableLessons.length === 0 ? (
        <div className="px-5 py-12 text-center text-sm text-[#64748B]">
          No lessons are currently marked as Available. Enable lessons in the Course Catalog tab to track per-lesson progress.
        </div>
      ) : (
        <div className="overflow-auto max-h-[680px]">
          <table className="w-max min-w-full border-collapse text-[12px]">
            <thead className="sticky top-0 z-20">
              <tr className="bg-[#E8ECF3] text-[#202B41] border-b border-[#CBD5E1]">
                <th
                  rowSpan={2}
                  className="sticky left-0 z-30 bg-[#E8ECF3] py-2 px-2.5 text-center font-bold border-r border-[#CBD5E1] w-[72px] min-w-[72px]"
                >
                  Div
                </th>
                <th
                  rowSpan={2}
                  className="sticky left-[72px] z-30 bg-[#E8ECF3] py-2 px-3 text-left font-bold border-r border-[#CBD5E1] w-[188px] min-w-[188px]"
                >
                  Team
                </th>
                <th
                  rowSpan={2}
                  className="sticky left-[260px] z-30 bg-[#E8ECF3] py-2 px-2 text-center font-bold border-r-2 border-[#94A3B8] w-[54px] min-w-[54px]"
                >
                  HC
                </th>
                <th
                  colSpan={availableLessons.length * 2}
                  className="py-1.5 px-2 text-center font-bold border-b border-[#CBD5E1] bg-[#E8ECF3]"
                >
                  Status
                </th>
              </tr>
              <tr className="bg-[#F1F5F9] text-[#202B41] border-b-2 border-[#94A3B8]">
                {availableLessons.map((lesson) => (
                  <th
                    key={lesson.id}
                    colSpan={2}
                    title={lesson.title}
                    className="py-1 px-1 text-center font-bold border-r border-[#CBD5E1] whitespace-nowrap"
                  >
                    <div className="text-[11.5px] leading-tight">{formatMSLabel(lesson.code)}</div>
                    <div className="mt-0.5 grid grid-cols-2 text-[10px] font-semibold text-[#475569] border-t border-[#CBD5E1]/70 pt-0.5">
                      <span className="px-1 border-r border-[#CBD5E1]/60">Done</span>
                      <span className="px-1">%Ach.</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groupedByDivision.map((group) => (
                <Fragment key={group.division}>
                  {group.rows.map((team, idx) => (
                    <tr
                      key={team.id}
                      className="border-b border-[#E2E8F0] hover:bg-slate-50/80 transition-colors"
                    >
                      {idx === 0 && (
                        <td
                          rowSpan={group.rows.length}
                          className="sticky left-0 z-10 px-2 py-2 text-center font-bold text-[#202B41] align-top border-r border-[#CBD5E1] whitespace-nowrap"
                          style={{ backgroundColor: getDivisionTint(group.division) }}
                        >
                          {group.division}
                        </td>
                      )}
                      <td
                        className="sticky left-[72px] z-10 bg-white py-1 px-2.5 text-[#0F172A] font-medium border-r border-[#CBD5E1] whitespace-nowrap max-w-[188px] truncate"
                        title={team.name}
                      >
                        {team.name}
                      </td>
                      <td className="sticky left-[260px] z-10 bg-[#F8FAFC] py-1 px-2 text-right font-mono tabular-nums font-semibold text-[#0F172A] border-r-2 border-[#94A3B8]">
                        {team.headcount}
                      </td>
                      {availableLessons.map((lesson) => {
                        const cellKey = `${team.id}::${lesson.code}`;
                        const currentDone = getTeamLessonDone(team, lesson.code);
                        const rate = getTeamLessonRate(team, lesson.code);
                        const displayVal =
                          cellKey in drafts ? drafts[cellKey] : String(currentDone);
                        const isBusy = busyKey === cellKey;

                        return (
                          <td
                            key={`${team.id}-${lesson.id}-pair`}
                            colSpan={2}
                            className="p-0 border-r border-[#CBD5E1]"
                          >
                            <div className="grid grid-cols-[44px_48px] items-stretch h-[28px]">
                              <input
                                type="text"
                                inputMode="numeric"
                                aria-label={`${team.name} ${formatMSLabel(lesson.code)} done`}
                                value={displayVal}
                                disabled={isBusy}
                                onFocus={(e) => e.target.select()}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  if (val === '' || /^\d+$/.test(val)) {
                                    setDrafts((prev) => ({ ...prev, [cellKey]: val }));
                                  }
                                }}
                                onBlur={(e) => {
                                  void commitCell(team, lesson.code, e.target.value);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.currentTarget.blur();
                                  } else if (e.key === 'Escape') {
                                    clearDraft(cellKey);
                                    e.currentTarget.blur();
                                  }
                                }}
                                className={`w-full h-full px-1 text-right font-mono tabular-nums text-[11.5px] bg-white text-[#0F172A] border-r border-[#E2E8F0] focus:outline-none focus:bg-indigo-50 focus:ring-1 focus:ring-inset focus:ring-indigo-500 ${
                                  isBusy ? 'opacity-50' : ''
                                }`}
                              />
                              <span
                                className={`flex items-center justify-center font-mono tabular-nums text-[11px] font-bold px-1 select-none ${getRateBadgeClasses(
                                  rate
                                )}`}
                                title={`${team.name} · ${formatMSLabel(lesson.code)}: ${currentDone} / ${team.headcount} (${rate.toFixed(1)}%)`}
                              >
                                {formatWholePct(rate)}
                              </span>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}

                  {/* Division Subtotal Row */}
                  <tr
                    key={`${group.division}-subtotal`}
                    className="bg-[#EEF2F6] border-t border-b-2 border-[#64748B] font-bold text-[#0F172A]"
                  >
                    <td
                      colSpan={2}
                      className="sticky left-0 z-10 bg-[#EEF2F6] py-1.5 px-2.5 text-left border-r border-[#CBD5E1] whitespace-nowrap"
                    >
                      {getSubtotalLabel(group.division)}
                    </td>
                    <td className="sticky left-[260px] z-10 bg-[#EEF2F6] py-1.5 px-2 text-right font-mono tabular-nums border-r-2 border-[#94A3B8]">
                      {group.totalHC.toLocaleString('en-US')}
                    </td>
                    {group.lessonTotals.map((lt) => (
                      <td
                        key={`${group.division}-tot-${lt.code}`}
                        colSpan={2}
                        className="p-0 border-r border-[#CBD5E1]"
                      >
                        <div className="grid grid-cols-[44px_48px] items-stretch h-[28px]">
                          <span className="flex items-center justify-end px-1 font-mono tabular-nums text-[11.5px] bg-[#EEF2F6] border-r border-[#CBD5E1]">
                            {lt.done}
                          </span>
                          <span
                            className={`flex items-center justify-center font-mono tabular-nums text-[11px] font-bold px-1 ${getRateBadgeClasses(
                              lt.rate
                            )}`}
                          >
                            {formatWholePct(lt.rate)}
                          </span>
                        </div>
                      </td>
                    ))}
                  </tr>
                </Fragment>
              ))}

              {/* Grand Total Row */}
              {filteredTeams.length > 0 && (
                <tr className="sticky bottom-0 z-20 bg-[#DCE3EE] border-t-2 border-[#334155] font-extrabold text-[#0F172A]">
                  <td
                    colSpan={2}
                    className="sticky left-0 z-30 bg-[#DCE3EE] py-2 px-2.5 text-left border-r border-[#94A3B8] whitespace-nowrap"
                  >
                    GRAND TOTAL
                  </td>
                  <td className="sticky left-[260px] z-30 bg-[#DCE3EE] py-2 px-2 text-right font-mono tabular-nums border-r-2 border-[#64748B]">
                    {grandTotals.totalHC.toLocaleString('en-US')}
                  </td>
                  {grandTotals.lessonTotals.map((lt) => (
                    <td
                      key={`grand-tot-${lt.code}`}
                      colSpan={2}
                      className="p-0 border-r border-[#94A3B8]"
                    >
                      <div className="grid grid-cols-[44px_48px] items-stretch h-[30px]">
                        <span className="flex items-center justify-end px-1 font-mono tabular-nums text-[11.5px] bg-[#DCE3EE] border-r border-[#94A3B8]">
                          {lt.done}
                        </span>
                        <span
                          className={`flex items-center justify-center font-mono tabular-nums text-[11px] font-bold px-1 ${getRateBadgeClasses(
                            lt.rate
                          )}`}
                        >
                          {formatWholePct(lt.rate)}
                        </span>
                      </div>
                    </td>
                  ))}
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {filteredTeams.length === 0 && availableLessons.length > 0 && (
        <div className="px-5 py-10 text-center text-sm text-[#64748B]">
          No teams match your current filters.
        </div>
      )}

      <p className="px-5 py-3 text-[12px] text-[#64748B] border-t border-[#E8ECF3]">
        Updating any per-lesson count automatically recalculates that team&apos;s division subtotal, grand total, and
        overall &ldquo;Fully trained&rdquo; count (minimum completed across all Available lessons).
      </p>
    </section>
  );
}
