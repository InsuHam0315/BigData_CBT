import sourceData from "./sources.json";
import topicData from "./topics.json";
import lessonData from "./lessons.json";
import caseData from "./cases.json";
import questionData from "./questions.json";
import blueprintData from "./blueprints.json";
import { finalSources, finalTopics, finalLessons, finalCases, finalQuestions, finalBlueprints, archivedFinalQuestions } from './final';
export * from './final';
import {courseSources,courseTopics,courseLessons,courseCases,courseQuestions,courseBlueprints,archivedCourseQuestions} from './course';
export * from './course';
import {lateNotionSources, lateNotionTopics, lateNotionLessons, lateNotionCases, lateNotionQuestions, lateNotionBlueprints} from './late-notion';
export * from './late-notion';
import { finalsPrepTopics, finalsPrepLessons, finalsPrepCases, finalsPrepQuestions, finalsPrepBlueprints, finalsPrepSources } from './finals-prep';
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
export const blueprints = blueprintData as ExamBlueprint[];
export const allLessons = [...courseLessons,...finalLessons, ...lateNotionLessons, ...finalsPrepLessons, ...lessons];
export const allCases = [...courseCases,...finalCases, ...lateNotionCases, ...finalsPrepCases, ...cases];
export const allQuestions = [...courseQuestions,...finalQuestions, ...lateNotionQuestions, ...finalsPrepQuestions, ...questions];
// Archived IDs stay available to saved drafts, results, bookmarks and backups.
// New chapter/case practice uses allQuestions and never reintroduces old items.
export const reviewQuestions = [...allQuestions, ...archivedFinalQuestions, ...archivedCourseQuestions];
export const allTopics = [...courseTopics,...finalTopics, ...lateNotionTopics, ...finalsPrepTopics, ...topics];
// Each paper samples every topic. Keep the two sets disjoint and stable on reload.
export const comprehensiveBlueprints: ExamBlueprint[] = ["all-practice", "all-mock"].map((id, index) => {
  const selected = allTopics.flatMap(topic => {
    const pool = allQuestions.filter(q => q.topic === topic.id && q.kind === "choice" && q.choices?.length === 4);
    const count = /^(?:[PFW]\d|N9)$/.test(topic.id) ? 2 : 1;
    const start = index * Math.floor(pool.length / 2);
    return Array.from({length: count}, (_, n) => pool[start + n * Math.floor(pool.length / 4)]);
  });
  return {
    id, title: index ? "전 범위 종합 모의고사" : "전 범위 종합 CBT",
    description: "중간고사 범위를 포함해 장별 강의, 필기본, 웹 교안, 노션 자료를 모두 다룹니다.",
    caseIds: [...new Set(selected.map(q => q.caseId))],
    questionIds: selected.map(q => q.id), defaultCount: selected.length, defaultMinutes: 60,
  };
});
export const allBlueprints = [...comprehensiveBlueprints,...courseBlueprints,...finalBlueprints, ...lateNotionBlueprints, ...finalsPrepBlueprints, ...blueprints];
export const lessonMap = Object.fromEntries(allLessons.map((l) => [l.id, l]));
export const caseMap = Object.fromEntries(allCases.map((c) => [c.id, c]));
export const questionMap = Object.fromEntries(reviewQuestions.map((q) => [q.id, q]));
export const sourceMap = Object.fromEntries([...sources,...finalSources,...courseSources,...lateNotionSources,...finalsPrepSources].map((s) => [s.id, s]));
