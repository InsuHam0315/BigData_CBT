import papers from "./comprehensive-rounds.json";
import { makeComprehensiveQuestions } from "./comprehensive-items";
import sourceData from "./sources.json";
import topicData from "./topics.json";
import lessonData from "./lessons.json";
import caseData from "./cases.json";
import questionData from "./questions.json";
import { finalSources, finalTopics, finalLessons, finalCases, finalQuestions, finalBlueprints, archivedFinalQuestions } from './final';
export * from './final';
import {courseSources,courseTopics,courseLessons,courseCases,courseQuestions,courseBlueprints,archivedCourseQuestions} from './course';
export * from './course';
import {lateNotionSources, lateNotionTopics, lateNotionLessons, lateNotionCases, lateNotionQuestions, lateNotionBlueprints} from './late-notion';
export * from './late-notion';
import { finalsPrepTopics, finalsPrepLessons, finalsPrepCases, finalsPrepQuestions, finalsPrepBlueprints, finalsPrepSources } from './finals-prep';
import { makeWebFinalsQuestions, webFinalsRounds } from "./web-finals";
import type {
  Source,
  Topic,
  Lesson,
  CaseStudy,
  Question,
  ExamBlueprint,
} from "../types";
export const sources = sourceData as Source[];
export const topics = topicData as Topic[];
export const lessons = lessonData as Lesson[];
export const cases = caseData as CaseStudy[];
export const questions = questionData as Question[];
export const allLessons = [...courseLessons,...finalLessons, ...lateNotionLessons, ...finalsPrepLessons, ...lessons];
export const allCases = [...courseCases,...finalCases, ...lateNotionCases, ...finalsPrepCases, ...cases];
export const comprehensiveQuestions = makeComprehensiveQuestions(allLessons);
export const allQuestions = [...courseQuestions,...finalQuestions, ...lateNotionQuestions, ...finalsPrepQuestions, ...questions, ...comprehensiveQuestions, ...makeWebFinalsQuestions(allLessons)];
// Archived IDs stay available to saved drafts, results, bookmarks and backups.
// New chapter/case practice uses allQuestions and never reintroduces old items.
export const reviewQuestions = [...allQuestions, ...archivedFinalQuestions, ...archivedCourseQuestions];
export const allTopics = [...courseTopics,...finalTopics, ...lateNotionTopics, ...finalsPrepTopics, ...topics];
export const questionMap = Object.fromEntries(reviewQuestions.map((q) => [q.id, q]));

// Pin the question IDs so adding source material cannot change an existing paper.
type ComprehensiveRound = ExamBlueprint & { mode: "practice" | "exam"; number: number };
export const comprehensiveBlueprints: ComprehensiveRound[] = Object.entries(papers).map(([id, questionIds]) => {
  const practice = id.startsWith("all-practice");
  const number = Number(id.split("-")[2] ?? 1);
  return {
    id, number, mode: practice ? "practice" : "exam",
    title: `전 범위 종합 ${practice ? "CBT" : "모의고사"} ${number}회차`,
    description: `중간고사부터 기말고사까지 장별 강의, 필기본, 웹 교안, 노션 자료의 ${allTopics.length}개 주제를 모두 다룹니다.`,
    caseIds: [...new Set(questionIds.map(id => questionMap[id].caseId))],
    questionIds, defaultCount: questionIds.length, defaultMinutes: 60,
  };
});
export const allBlueprints = [...comprehensiveBlueprints,...courseBlueprints,...finalBlueprints, ...lateNotionBlueprints, ...finalsPrepBlueprints, ...webFinalsRounds];
export const lessonMap = Object.fromEntries(allLessons.map((l) => [l.id, l]));
export const caseMap = Object.fromEntries(allCases.map((c) => [c.id, c]));
export const sourceMap = Object.fromEntries([...sources,...finalSources,...courseSources,...lateNotionSources,...finalsPrepSources].map((s) => [s.id, s]));
