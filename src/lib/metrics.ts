import type {
  DashboardMetrics,
  Division,
  DivisionSummary,
  LessonRecord,
  TeamRecord,
} from '../types/dashboard';
import { getTeamLessonDone, getTeamRate, getTeamStatus } from '../types/dashboard';

function computeAvgLessonRate(teams: TeamRecord[], availableCodes: string[]): number {
  const totalHC = teams.reduce((s, t) => s + t.headcount, 0);
  if (totalHC <= 0 || availableCodes.length === 0) return 0;
  let totalDoneSlots = 0;
  for (const code of availableCodes) {
    for (const t of teams) {
      totalDoneSlots += getTeamLessonDone(t, code);
    }
  }
  return Math.min(100, (totalDoneSlots / (totalHC * availableCodes.length)) * 100);
}

function summarizeDivision(
  teams: TeamRecord[],
  division: Division,
  availableCodes: string[]
): DivisionSummary {
  const subset = teams.filter((t) => t.division === division);
  const staffCount = subset.reduce((sum, t) => sum + t.headcount, 0);
  const completedCount = subset.reduce((sum, t) => sum + t.completedCount, 0);
  const teamsComplete = subset.filter((t) => getTeamStatus(t) === 'complete').length;
  const rate = staffCount > 0 ? Math.min(100, (completedCount / staffCount) * 100) : 0;
  const avgLessonRate = computeAvgLessonRate(subset, availableCodes);

  return {
    division,
    teamCount: subset.length,
    staffCount,
    completedCount,
    rate,
    avgLessonRate,
    teamsComplete,
  };
}

export function computeDashboardMetrics(
  teams: TeamRecord[],
  lessons: Array<Pick<LessonRecord, 'code' | 'available'>>
): DashboardMetrics {
  const availableCodes = lessons.filter((l) => l.available).map((l) => l.code);
  const totalStaff = teams.reduce((sum, t) => sum + t.headcount, 0);
  const fullyTrained = teams.reduce((sum, t) => sum + t.completedCount, 0);
  const overallRate = totalStaff > 0 ? Math.min(100, (fullyTrained / totalStaff) * 100) : 0;
  const avgLessonRate = computeAvgLessonRate(teams, availableCodes);

  const totalTeams = teams.length;
  let teamsComplete = 0;
  let teamsInProgress = 0;
  let teamsPending = 0;

  for (const team of teams) {
    const status = getTeamStatus(team);
    if (status === 'complete') teamsComplete += 1;
    else if (status === 'in_progress') teamsInProgress += 1;
    else teamsPending += 1;
  }

  const teamsCompleteRate = totalTeams > 0 ? (teamsComplete / totalTeams) * 100 : 0;
  const availableLessons = availableCodes.length;
  const totalLessons = lessons.length;

  const ivi = summarizeDivision(teams, 'IVI', availableCodes);
  const hs = summarizeDivision(teams, 'HS', availableCodes);
  const common = summarizeDivision(teams, 'Common', availableCodes);

  const eligibleForRank = teams
    .filter((t) => t.headcount > 0)
    .sort((a, b) => getTeamRate(b) - getTeamRate(a) || a.name.localeCompare(b.name));

  const topTeams = eligibleForRank.slice(0, 5);
  const attentionTeams = eligibleForRank.slice().reverse().slice(0, 5);

  return {
    totalStaff,
    fullyTrained,
    overallRate,
    avgLessonRate,
    totalTeams,
    teamsComplete,
    teamsInProgress,
    teamsPending,
    teamsCompleteRate,
    availableLessons,
    totalLessons,
    ivi,
    hs,
    common,
    topTeams,
    attentionTeams,
  };
}
