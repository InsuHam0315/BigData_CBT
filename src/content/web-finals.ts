import itemData from "./web-finals-items.json";
import type { ExamBlueprint, Lesson, Question } from "../types";

export const webFinalsPath = "/cbt/finals";
const bankDescription = "웹사이트 1~6주차 교안으로 구성한 기말고사 연습";

type Week = 1 | 2 | 3 | 4 | 5 | 6;
type Item = [
  week: Week, page: number, stem: string, choices: [string, string, string, string],
  correct: 0 | 1 | 2 | 3, explanation: string,
];
const rounds = itemData as Item[][];
const weekLessons = { 1: "B2", 2: "B1", 3: "W03", 4: "W04", 5: "W05", 6: "W06" };
const weekSources = { 1: "web1", 2: "web2", 3: "W03", 4: "W04", 5: "W05", 6: "W06" };
const choiceIds = ["A", "B", "C", "D"] as const;

export const isWebFinalsQuestion = (id: string) => /^WF[1-3]Q(?:0[1-9]|1\d|20)$/.test(id);

export function makeWebFinalsQuestions(lessons: Lesson[]): Question[] {
  return rounds.flatMap((items, roundIndex) => items.map(([week, page, stem, options, correct, explanation], index) => {
    const lesson = lessons.find(item => item.id === weekLessons[week])!;
    return {
      id: `WF${roundIndex + 1}Q${String(index + 1).padStart(2, "0")}`,
      lessonId: lesson.id, topic: lesson.topic, caseId: lesson.caseIds[0],
      kind: "choice", difficulty: "보통", skill: "개념 적용", mistake: "개념",
      stem, choices: options.map((text, i) => ({ id: choiceIds[i], text, reason: "" })),
      correctId: choiceIds[correct], explanation, steps: [], commonError: "",
      ...(week === 4
        ? { webSection: page === 2 ? "2.3" : page === 5 ? "2.5" : "2.4", sources: [] }
        : { sources: [{ sourceId: weekSources[week], pages: [page] }] }),
      origin: "직접 작성한 예상 연습문제",
    };
  }));
}

export const webFinalsRounds: (ExamBlueprint & { number: number })[] = rounds.map((items, index) => ({
  id: `web-finals-${index + 1}`,
  number: index + 1,
  title: `기말고사 CBT ${index + 1}회차`,
  description: bankDescription,
  defaultCount: items.length,
  defaultMinutes: 0,
  caseIds: [],
  questionIds: items.map((_, questionIndex) => `WF${index + 1}Q${String(questionIndex + 1).padStart(2, "0")}`),
}));
