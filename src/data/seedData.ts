import type { Division, LessonRecord, ProgramSettings, TeamRecord } from '../types/dashboard';

export const DEFAULT_FORMULA_NOTE =
  'Completion rate = employees who completed every Available lesson ÷ total eligible staff × 100%. Headcounts cover 55 tracked teams across IVI (271), HS (533), and Common (123) totaling 927 eligible staff. Each team also tracks per-lesson completion (MS 01–MS 09 / EP 01–EP 09); updating a lesson count automatically updates the team overall minimum count.';

export function buildDefaultSettings(): ProgramSettings {
  const now = new Date().toISOString();
  return {
    title: 'AX Copilot Training Progress',
    subtitle: 'LGEVH | Team-level & per-lesson completion monitoring (IVI · HS · Common)',
    formulaNote: DEFAULT_FORMULA_NOTE,
    seeded: true,
    sourceFileName: 'AX Copilot Status (MS 01–09)',
    revalidationPending: false,
    updatedAt: now,
  };
}

interface RawTeamSeed {
  id: string;
  name: string;
  division: Division;
  group: string;
  hc: number;
  ms: [number, number, number, number, number, number, number, number, number];
}

// Transcribed verbatim from the attached spreadsheet image and mathematically verified:
// IVI TOTAL (17 teams): HC=271, MS01..09 = [219, 209, 199, 196, 187, 168, 172, 169, 171]
// HS TOTAL  (29 teams): HC=533, MS01..09 = [347, 316, 300, 291, 288, 237, 246, 242, 248]
// COMMON TOTAL (9 teams): HC=123, MS01..09 = [74, 69, 66, 67, 65, 56, 57, 57, 54]
// GRAND TOTAL (55 teams): HC=927, MS01..09 = [640, 594, 565, 554, 540, 461, 475, 468, 473]
const VERIFIED_SEED_ROWS: RawTeamSeed[] = [
  // IVI — 17 teams, 271 HC
  { id: 'ivi_01', name: 'Element Technology', division: 'IVI', group: 'LGEVH IVI Division', hc: 17, ms: [14, 15, 15, 15, 15, 12, 12, 10, 12] },
  { id: 'ivi_02', name: 'IVI Customer Audit', division: 'IVI', group: 'LGEVH IVI Division', hc: 17, ms: [17, 15, 16, 15, 15, 14, 16, 16, 16] },
  { id: 'ivi_03', name: 'IVI LD 1', division: 'IVI', group: 'LGEVH IVI Division', hc: 22, ms: [21, 21, 20, 20, 20, 17, 19, 19, 18] },
  { id: 'ivi_04', name: 'IVI LD 2', division: 'IVI', group: 'LGEVH IVI Division', hc: 17, ms: [17, 17, 17, 17, 17, 17, 16, 16, 17] },
  { id: 'ivi_05', name: 'IVI LQC', division: 'IVI', group: 'LGEVH IVI Division', hc: 15, ms: [1, 1, 0, 0, 0, 0, 0, 0, 0] },
  { id: 'ivi_06', name: 'IVI Mat Mgt', division: 'IVI', group: 'LGEVH IVI Division', hc: 16, ms: [13, 12, 11, 11, 10, 15, 15, 14, 14] },
  { id: 'ivi_07', name: 'IVI Mat Purchasing', division: 'IVI', group: 'LGEVH IVI Division', hc: 15, ms: [15, 15, 15, 15, 14, 13, 13, 13, 14] },
  { id: 'ivi_08', name: 'IVI MFG', division: 'IVI', group: 'LGEVH IVI Division', hc: 24, ms: [15, 14, 14, 12, 12, 9, 9, 8, 9] },
  { id: 'ivi_09', name: 'IVI OQA', division: 'IVI', group: 'LGEVH IVI Division', hc: 12, ms: [10, 10, 9, 9, 9, 10, 10, 10, 10] },
  { id: 'ivi_10', name: 'IVI PD', division: 'IVI', group: 'LGEVH IVI Division', hc: 17, ms: [15, 13, 11, 12, 10, 9, 10, 9, 8] },
  { id: 'ivi_11', name: 'IVI PE', division: 'IVI', group: 'LGEVH IVI PE Team', hc: 20, ms: [20, 20, 20, 20, 19, 12, 12, 15, 14] },
  { id: 'ivi_12', name: 'IVI Proc', division: 'IVI', group: 'LGEVH IVI Division', hc: 25, ms: [17, 16, 13, 11, 10, 10, 8, 8, 8] },
  { id: 'ivi_13', name: 'IVI QA', division: 'IVI', group: 'LGEVH IVI Division', hc: 1, ms: [1, 1, 1, 1, 1, 1, 1, 1, 1] },
  { id: 'ivi_14', name: 'IVI QA CS', division: 'IVI', group: 'LGEVH IVI Division', hc: 14, ms: [10, 8, 7, 8, 5, 4, 3, 3, 3] },
  { id: 'ivi_15', name: 'IVI SCM', division: 'IVI', group: 'LGEVH IVI Division', hc: 16, ms: [13, 12, 12, 12, 12, 11, 12, 11, 11] },
  { id: 'ivi_16', name: 'IVI SQA', division: 'IVI', group: 'LGEVH IVI Division', hc: 16, ms: [14, 14, 12, 12, 12, 11, 11, 11, 11] },
  { id: 'ivi_17', name: 'IVI Task', division: 'IVI', group: 'LGEVH IVI Division', hc: 7, ms: [6, 5, 6, 6, 6, 3, 5, 5, 5] },

  // HS — 29 teams, 533 HC
  { id: 'hs_01', name: 'Cooking Proc', division: 'HS', group: 'LGEVH HS Division', hc: 14, ms: [8, 5, 6, 4, 4, 4, 3, 3, 3] },
  { id: 'hs_02', name: 'Cooking QA', division: 'HS', group: 'LGEVH HS Division', hc: 20, ms: [18, 18, 16, 16, 16, 14, 12, 14, 13] },
  { id: 'hs_03', name: 'DW LD', division: 'HS', group: 'LGEVH HS Division', hc: 15, ms: [14, 14, 14, 14, 14, 13, 14, 14, 13] },
  { id: 'hs_04', name: 'DW MFG', division: 'HS', group: 'LGEVH HS Division', hc: 8, ms: [8, 7, 7, 7, 7, 6, 6, 6, 5] },
  { id: 'hs_05', name: 'HS Controller Dev', division: 'HS', group: 'LGEVH HS Division', hc: 38, ms: [2, 2, 2, 3, 2, 2, 3, 3, 2] },
  { id: 'hs_06', name: 'HS LD', division: 'HS', group: 'LGEVH HS Division', hc: 1, ms: [1, 1, 1, 1, 1, 1, 1, 1, 1] },
  { id: 'hs_07', name: 'HS LD Support', division: 'HS', group: 'LGEVH HS Division', hc: 23, ms: [22, 21, 22, 21, 22, 17, 18, 17, 19] },
  { id: 'hs_08', name: 'HS MIT', division: 'HS', group: 'LGEVH HS Division', hc: 13, ms: [10, 8, 7, 7, 7, 5, 4, 4, 5] },
  { id: 'hs_09', name: 'HS PE', division: 'HS', group: 'LGEVH HS Division', hc: 27, ms: [6, 3, 2, 1, 1, 1, 1, 1, 1] },
  { id: 'hs_10', name: 'HS Planning', division: 'HS', group: 'LGEVH HS Division', hc: 9, ms: [9, 9, 9, 8, 7, 7, 7, 8, 7] },
  { id: 'hs_11', name: 'HS Proc', division: 'HS', group: 'LGEVH HS Division', hc: 6, ms: [3, 3, 3, 3, 3, 3, 3, 3, 3] },
  { id: 'hs_12', name: 'HS SCM', division: 'HS', group: 'LGEVH HS Division', hc: 23, ms: [21, 20, 21, 19, 19, 13, 16, 15, 15] },
  { id: 'hs_13', name: 'Kitchen QA', division: 'HS', group: 'LGEVH HS Division', hc: 15, ms: [12, 13, 13, 13, 14, 11, 11, 10, 11] },
  { id: 'hs_14', name: 'Kitchen/Cooking Mat', division: 'HS', group: 'LGEVH HS Division', hc: 34, ms: [29, 25, 21, 19, 21, 13, 12, 12, 13] },
  { id: 'hs_15', name: 'Kitchen/Cooking MFG', division: 'HS', group: 'LGEVH HS Division', hc: 1, ms: [1, 1, 1, 1, 1, 1, 1, 1, 0] },
  { id: 'hs_16', name: 'Kitchen/Cooking QA', division: 'HS', group: 'LGEVH HS Division', hc: 5, ms: [4, 4, 3, 3, 3, 0, 1, 1, 1] },
  { id: 'hs_17', name: 'Living MFG', division: 'HS', group: 'LGEVH HS Division', hc: 12, ms: [12, 12, 12, 12, 11, 11, 12, 11, 12] },
  { id: 'hs_18', name: 'Living Proc', division: 'HS', group: 'LGEVH HS Division', hc: 14, ms: [9, 7, 6, 6, 5, 4, 5, 4, 4] },
  { id: 'hs_19', name: 'Living QA', division: 'HS', group: 'LGEVH HS Division', hc: 43, ms: [29, 27, 24, 24, 24, 22, 22, 21, 22] },
  { id: 'hs_20', name: 'Living/Motor Mat', division: 'HS', group: 'LGEVH HS Division', hc: 32, ms: [28, 26, 26, 25, 26, 19, 21, 22, 23] },
  { id: 'hs_21', name: 'Motor', division: 'HS', group: 'LGEVH HS Division', hc: 5, ms: [1, 0, 0, 1, 1, 0, 1, 0, 1] },
  { id: 'hs_22', name: 'Oven LD', division: 'HS', group: 'LGEVH HS Division', hc: 25, ms: [15, 13, 12, 8, 8, 5, 8, 5, 5] },
  { id: 'hs_23', name: 'Oven MFG', division: 'HS', group: 'LGEVH HS Division', hc: 12, ms: [11, 11, 11, 11, 11, 10, 10, 11, 11] },
  { id: 'hs_24', name: 'REF LD', division: 'HS', group: 'LGEVH HS Division', hc: 23, ms: [22, 21, 19, 20, 20, 19, 18, 18, 18] },
  { id: 'hs_25', name: 'REF MD', division: 'HS', group: 'LGEVH HS Division', hc: 25, ms: [5, 4, 3, 3, 3, 3, 3, 3, 3] },
  { id: 'hs_26', name: 'REF MFG', division: 'HS', group: 'LGEVH HS Division', hc: 13, ms: [12, 12, 12, 12, 12, 11, 11, 11, 10] },
  { id: 'hs_27', name: 'REF Proc', division: 'HS', group: 'LGEVH HS Division', hc: 10, ms: [0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 'hs_28', name: 'VCC LD', division: 'HS', group: 'LGEVH HS Division', hc: 20, ms: [20, 17, 15, 16, 15, 14, 12, 14, 16] },
  { id: 'hs_29', name: 'WM LD', division: 'HS', group: 'LGEVH HS Division', hc: 47, ms: [15, 12, 12, 13, 10, 8, 10, 9, 11] },

  // Common — 9 teams, 123 HC
  { id: 'common_01', name: 'Accounting', division: 'Common', group: 'LGEVH Business Management Department', hc: 16, ms: [11, 7, 7, 6, 7, 3, 5, 6, 4] },
  { id: 'common_02', name: 'BP', division: 'Common', group: 'LGEVH Business Management Department', hc: 14, ms: [1, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 'common_03', name: 'EXIM Management', division: 'Common', group: 'LGEVH Business Management Department', hc: 6, ms: [0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 'common_04', name: 'GP', division: 'Common', group: 'LGEVH Business Management Department', hc: 5, ms: [0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 'common_05', name: 'HR/EA/GA', division: 'Common', group: 'LGEVH HR/Supporting Department', hc: 26, ms: [26, 26, 26, 26, 26, 26, 26, 26, 26] },
  { id: 'common_06', name: 'Innovation', division: 'Common', group: 'LGEVH Innovation Team', hc: 6, ms: [6, 6, 6, 6, 6, 6, 5, 4, 5] },
  { id: 'common_07', name: 'IT/Security', division: 'Common', group: 'LGEVH Business Management Department', hc: 29, ms: [19, 20, 18, 18, 18, 15, 14, 14, 13] },
  { id: 'common_08', name: 'Logistics', division: 'Common', group: 'LGEVH Business Management Department', hc: 9, ms: [0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 'common_09', name: 'SHEE', division: 'Common', group: 'LGEVH SHEE Team', hc: 12, ms: [11, 10, 9, 11, 8, 6, 7, 7, 6] },
];

export function buildSeedTeams(): TeamRecord[] {
  const now = new Date().toISOString();
  return VERIFIED_SEED_ROWS.map((row, idx) => {
    const lessonDone: Record<string, number> = {};
    row.ms.forEach((val, mIdx) => {
      const code = `EP_${String(mIdx + 1).padStart(2, '0')}`;
      lessonDone[code] = val;
    });
    const completedCount = Math.min(...row.ms);
    const hasAnyReport = row.ms.some((v) => v > 0);
    return {
      id: row.id,
      name: row.name,
      division: row.division,
      group: row.group,
      headcount: row.hc,
      completedCount,
      lessonDone,
      reported: hasAnyReport,
      notes: '',
      sortOrder: idx + 1,
      updatedAt: now,
    };
  });
}

const EXACT_LESSON_TITLES = [
  'Data Protection — Your Data Isn’t Used for Training',
  'File Storage — Where Chat Files and Team Files Are Stored',
  'How Copilot Works — What Copilot Uses to Answer Your Prompt',
  'Writing Good Prompts — GCSE',
  'Chats and Team Channels — What Goes Where',
  'Meeting Setup — Transcripts, Recording, and Facilitator',
  'Catching Up on Meetings — The Recap Tab and Pre-Meeting Briefings',
  'Checking Sources — For Reference vs. Confirmed',
  'Pages — Turn Chat Answers into Documents You Edit Together',
  'Agent Basics — What They Are, Where to Open Them, When to Use Them',
  'Agent Builder — Build an Agent for Your Work',
  'Instructions and Memory — Set Up Your Copilot',
  'Copilot in Outlook — Start Your Day with Email and Calendar',
  'Copilot in Teams — Catch Up on Chats and Channels',
  'Copilot in Word — Draft from Your Files and Revise',
  'Copilot in Excel ① — Clean Your Data, Spot Unusual Numbers, and Try Your First Skill',
  'Copilot in Excel ② — Charts and Dashboards, with Team Standards as Rules',
  'Copilot in PowerPoint ① — Draft Slides from a Word Report and Excel Charts',
  'Copilot in PowerPoint ② — Company Templates, Brand Kits, and Skills for Repeated Work',
  'Projects — Bring Scattered Files Together and Reuse Them Next Month',
  'Workspaces — Work as a Team from the Same Files and Standards',
  'Excel in Depth ① — Set Your Criteria and Review the Plan First',
  'Excel in Depth ② — Look Ahead to Next Quarter with Formulas',
  'Microsoft Agents — Start with Researcher and Analyst',
  'Handing Work to Agents — Break It Down, Delegate, Review, Confirm',
  'Agent Builder in Depth ① — A Review Agent for Your Reports',
  'Agent Builder in Depth ② — A Team FAQ Agent Grounded in Policy Documents',
  'Copilot Studio ① — The Building Blocks, Seen Through a Proposal Agent',
  'Copilot Studio ② — A Weekly Reporting Agent That Runs on Schedule',
  'Real-World Examples — How Our Teams Use Copilot',
];

const SECTION_MODULES = ['Basics', 'Applications', 'Advanced'] as const;

export function buildSeedLessons(): LessonRecord[] {
  const now = new Date().toISOString();
  return EXACT_LESSON_TITLES.map((title, idx) => ({
    id: `lesson_${String(idx + 1).padStart(2, '0')}`,
    code: `EP_${String(idx + 1).padStart(2, '0')}`,
    title,
    module: SECTION_MODULES[Math.floor(idx / 10)],
    durationMinutes: 20,
    available: idx < 9,
    description: '',
    sortOrder: idx + 1,
    updatedAt: now,
  }));
}

export function formatLessonCode(code: string): string {
  return code.replace(/^EP_/i, 'EP ');
}
