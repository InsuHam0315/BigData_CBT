import type { CaseStudy, ExamBlueprint, Lesson, Question, Topic } from "../types";
import { lateNotionItems, type LateNotionItem } from "./late-notion-items";
import { lateNotionUnits } from "./late-notion-notes";

export { lateNotionSources, lateNotionUnits } from "./late-notion-notes";

const roundPositions = [
  [2, 1, 2, 0, 3, 3, 1, 0, 0, 2, 3, 0, 1, 2, 3, 1, 2, 3, 1, 3, 0, 1, 0, 2],
  [3, 0, 1, 1, 2, 0, 3, 2, 2, 0, 1, 3, 0, 3, 2, 1, 3, 0, 0, 2, 1, 3, 2, 1],
  [1, 2, 0, 3, 2, 3, 3, 1, 0, 2, 1, 0, 3, 2, 1, 2, 0, 3, 1, 0, 2, 1, 3, 0],
  [1, 3, 2, 0, 3, 1, 0, 2],
];

type Unit = typeof lateNotionUnits[number];

export function isLateNotionQuestion(id: string) {
  return /^N26R04Q0[1-8]$/.test(id) || /^N26R0[1-3]Q(?:0[1-9]|1[0-9]|2[0-4])$/.test(id);
}

function makeQuestion(
  unit: Unit,
  [pages, stem, correct, distractors, explanation, exhibit, sourceId = unit.id]: LateNotionItem,
  roundIndex: number,
  index: number,
): Question {
  const answers = [...distractors];
  const correctPosition = roundPositions[roundIndex][index];
  answers.splice(correctPosition, 0, correct);
  const optionIds = ["A", "B", "C", "D"];
  return {
    id: `N26R0${roundIndex + 1}Q${String(index + 1).padStart(2, "0")}`,
    caseId: unit.id,
    topic: unit.topic,
    kind: "choice",
    difficulty: "보통",
    skill: exhibit?.chart ? "그래프 해석" : exhibit?.code ? "코드 읽기" : exhibit?.rows.length ? "표 해석" : "개념 적용",
    mistake: exhibit?.code ? "코드" : "개념",
    stem,
    choices: answers.map((answer, i) => ({
      id: optionIds[i],
      text: answer,
      reason: i === correctPosition ? explanation : "이 상황에는 적용할 수 없습니다.",
    })),
    correctId: optionIds[correctPosition],
    explanation,
    steps: [],
    commonError: "",
    lessonId: unit.id,
    sources: [{ sourceId, pages }],
    origin: "직접 작성한 예상 연습문제",
    exhibit,
  };
}

// Preserve existing question IDs and answer keys when adding the week 5 attachment.
const originalUnits = lateNotionUnits.filter(unit => unit.id !== "NTML");
const attachment = lateNotionUnits.find(unit => unit.id === "NTML")!;
const rounds = roundPositions.slice(0, 3).map((_, roundIndex) =>
  [0, 1, 2].flatMap(group =>
    originalUnits.map((unit, unitIndex) => {
      const index = group * originalUnits.length + unitIndex;
      return makeQuestion(unit, lateNotionItems[unit.id][roundIndex * 3 + group], roundIndex, index);
    }),
  ),
);

rounds.push(lateNotionItems.NTML.map((item, i) => makeQuestion(attachment, item, 3, i)));

export const lateNotionQuestions = rounds.flat();

export const lateNotionBlueprints: ExamBlueprint[] = rounds.map((questions, i) => ({
  id: `late-notion-${i + 1}`,
  title: i === 3 ? "5주차 첨부 · 빅데이터 분석과 머신러닝 CBT" : `노션 종합 CBT ${i + 1}회차`,
  description: i === 3 ? attachment.summary : "노션 7개와 Spark 보충 자료를 적용하는 종합 연습",
  caseIds: [...new Set(questions.map(q => q.caseId))],
  questionIds: questions.map(q => q.id),
  defaultCount: questions.length,
  defaultMinutes: 30,
}));

export const lateNotionTopics: Topic[] = lateNotionUnits.map(unit => ({
  id: unit.topic,
  title: unit.title,
  subtitle: unit.summary,
}));

export const lateNotionLessons: Lesson[] = lateNotionUnits.map(unit => {
  const firstQuestion = lateNotionQuestions.find(q => q.lessonId === unit.id)!;
  return {
    id: unit.id,
    topic: unit.topic,
    title: unit.title,
    minutes: 5,
    intro: unit.summary,
    prerequisiteIds: [],
    walkthrough: [],
    workedExamples: [],
    codeKind: "diagram",
    selfChecks: [],
    keyPoints: [unit.summary],
    tags: [],
    objectives: [],
    sections: unit.notes.map(note => ({
      heading: note.title, body: note.points.map(([term, meaning]) => `${term} · ${meaning}`), source: note.ref,
    })),
    additionalSections: [],
    corrections: [],
    terms: unit.notes.flatMap(note => note.points.map(([term, meaning]) => [term, meaning])),
    code: "",
    codeNotes: [],
    readOrder: [],
    mistakes: [],
    check: { question: firstQuestion.stem, answer: firstQuestion.explanation },
    caseIds: [unit.id],
    sources: unit.notes.map(note => note.ref),
    supplements: [],
  };
});

export const lateNotionCases: CaseStudy[] = lateNotionUnits.map(unit => ({
  id: unit.id,
  topic: unit.topic,
  title: unit.title,
  scenario: unit.summary,
  unit: "문제별 표기",
  validN: 0,
  exclusions: "",
  assumptions: [],
  synthetic: true,
  numericOrigin: "문항의 표와 수치는 풀이용 예시",
  columns: [],
  rows: [],
  code: "",
  codeNotes: [],
  guide: [],
  lessonId: unit.id,
  sources: unit.notes.map(note => note.ref),
  supplements: [],
  questionIds: lateNotionQuestions.filter(q => q.caseId === unit.id).map(q => q.id),
}));
