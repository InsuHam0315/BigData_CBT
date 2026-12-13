import { isLateNotionQuestion } from './content/late-notion';
import { isFinalsPrepQuestion } from './content/finals-prep';
import { isWebFinalsQuestion, webFinalsPath } from './content/web-finals';

export type AssessmentSection = 'cbt' | 'mock' | 'finals';

/** A round belongs to its source, regardless of the mode used in an older URL. */
export function roundSection(roundId: string): AssessmentSection | null {
  if (/^web-finals-[1-3]$/.test(roundId)) return 'cbt';
  if (/^all-practice(?:-[2-5])?$/.test(roundId)) return 'cbt';
  if (/^all-mock(?:-[2-5])?$/.test(roundId)) return 'mock';
  if (/^final-[1-5]$/.test(roundId)) return 'cbt';
  if (/^late-notion(?:-[1-4])?$/.test(roundId)) return 'cbt';
  if (/^course-[1-5]$/.test(roundId)) return 'mock';
  if (/^(?:week03|weeks03-0[4-6])-(?:practice|mock)$/.test(roundId)) return 'finals';
  return null;
}

export function roundStartPath(roundId: string, fallback: AssessmentSection = 'cbt') {
  if (/^web-finals-[1-3]$/.test(roundId)) return `${webFinalsPath}/${roundId.slice(-1)}`;
  return `/${roundSection(roundId) ?? fallback}/${roundId}`;
}

export function assessmentEntryPath(section: Exclude<AssessmentSection, 'finals'>, roundId?: string, search = '') {
  // Old case papers no longer have a start screen. Keep saved results readable.
  if (roundId && /^mock-[1-5]$/.test(roundId)) return `/${section}`;
  if (roundId) return roundStartPath(roundId, section);
  // Both old concept links referred to the 19-page PDF. Preserve that source.
  return new URLSearchParams(search).get('scope') === 'concept' ? '/cbt' : `/${section}`;
}

export function questionSection(ids: string[]): AssessmentSection | null {
  if (ids.length && ids.every(isWebFinalsQuestion)) return 'cbt';
  if (ids.length && ids.every(id => /^F(?:26R)?\d{2}Q\d{2}$/.test(id))) return 'cbt';
  if (ids.length && ids.every(isLateNotionQuestion)) return 'cbt';
  if (ids.length && ids.every(id => /^C26(?:V2)?R\d{2}Q\d{2}$/.test(id))) return 'mock';
  if (ids.length && ids.every(isFinalsPrepQuestion)) return 'finals';
  return null;
}
