import type { Lesson, SourceSection, SourceRef, Question } from "../types";
import { topics, lessons, finalLessons, lessonMap, lateNotionUnits } from "./index";
import { week03Lessons } from "./web-week03";
import { week04Notes } from "./web-week04";
import { week05Notes } from "./web-week05";
import { week06Notes } from "./web-week06";
import { guides, type Guide } from "./chapter-guides";

// Chapter order is independent of the topic IDs stored in exam attempts and backups.
export const chapters = [
  ...topics,
  { id: "I", title: "타이타닉과 머신러닝", subtitle: "승객 자료 탐색부터 생존 예측, 분류 평가, 텍스트 분석과 군집화까지" },
  { id: "J", title: "하둡 클러스터와 YARN", subtitle: "블록의 이동 경로, 작업별 자원 배정, 3노드 실습 검증" },
  { id: "K", title: "MapReduce와 Hadoop Streaming", subtitle: "과일 WordCount에서 시작해 셔플 비용과 집계의 정확성 검증하기" },
  { id: "L", title: "Spark와 분산 군집화", subtitle: "RDD의 지연 평가와 캐싱, Hadoop과 Spark의 K-Means 비교" },
];

type Section = SourceSection & { anchor?: string; webSection?: string; pairs?: [string,string][] };
export type ChapterLesson = Omit<Lesson, "sections"> & { chapter: string; sections: Section[] };
type Note = { title: string; pages?: string; points: readonly (readonly string[])[] };
function selectPairs(note: Note, take?: number[]): [string,string][] {
  return note.points.filter((_, i) => !take || take.includes(i)).map(([term,text]) => [term,text]);
}
function web(sourceId: string, note: Note, take?: number[]): Section {
  const [first, last = first] = note.pages?.split(" ")[0].split("–").map(Number) ?? [];
  const pages = first ? Array.from({ length: last - first + 1 }, (_, i) => first + i) : [];
  const pairs = selectPairs(note, take);
  return {
    heading: note.title.replace(/^[\d.·–]+ /, ""),
    webSection: pages.length ? undefined : note.title.split(" ")[0],
    source: { sourceId, pages },
    pairs, body: pairs.map(([k,v]) => k + " · " + v),
  };
}
function notion(id: string, index: number, take?: number[]): Section {
  const note = lateNotionUnits.find(unit => unit.id === id)!.notes[index];
  const pairs = selectPairs(note, take);
  return { heading: note.title, source: note.ref, pairs, body: pairs.map(([k,v]) => k + " · " + v) };
}
function textbook(chapter: number, index: number, heading: string, take?: number[]): Section {
  const l = finalLessons[chapter - 1], s = l.sections[index];
  return { ...s, heading, anchor: l.id + "-" + index, body: take ? take.map(i => s.body[i]) : s.body };
}

// Keep only the new applications and evidence alongside the existing explanations.
const additions: Record<string, Section[]> = {
  A5: [textbook(2, 4, "Linux 명령으로 처리 자원 확인하기", [0,2])],
  B1: [
    textbook(2, 1, "5V별로 측정할 질문 정하기", [0,1,2,3,4]),
    { ...notion("NTML", 0, [3,4]), heading: "정제 후에도 남는 불확실성과 가치" },
    textbook(2, 2, "보존 용량과 피크 시간의 적체 계산"),
  ],
  B2: [textbook(1, 3, "센서와 카탈로그의 처리 단계 비교")],
  B3: [{ ...notion("NTML", 1, [1,2]), heading: "센서에서 수집한 값을 분석에 쓰기까지" }],
  C1: [textbook(2, 3, "증설 효과를 비교하는 실험", [1,2,3,4]), web("W04",week04Notes[0],[2,3])],
  C2: [textbook(1, 2, "수집부터 배포까지 단계별 실패와 입출력 계약")],
  C3: [textbook(2, 0, "처리량과 지연을 따로 측정하는 이유", [1,2,3])],
  C4: [{ ...web("W04",week04Notes[0],[1,4]), heading:"데이터 지역성과 백업 계획" }],
  C5: [{ ...web("W04",week04Notes[4],[4]), heading:"객체 저장소로 옮길 때 확인할 연산" }],
  D2: [{ ...web("W03",week03Lessons[1],[1]), heading:"CSV 검증 순서" }],
  E1: [
    textbook(1, 0, "질문에서 관찰 단위와 입력 파일 정하기", [1,2]),
    textbook(3, 0, "Kaggle에서 분석 가능한 질문 고르기", [0,2,3]),
    textbook(3, 1, "첫 세 행에서 제목과 숫자 구분하기", [2,3]),
    { ...web("W03",week03Lessons[4],[1,2]), heading:"분석 카드와 대규모 데이터로의 확장" },
  ],
  E2: [
    textbook(1, 1, "데이터 처리·DevOps·생성형 AI의 역할"),
    textbook(1, 4, "재현성과 실행 시간 비교 조건", [0,1,2]),
    textbook(2, 5, "생성형 AI가 제안한 코드 검증하기"),
    { ...web("W03",week03Lessons[0],[0]), heading:"데이터와 노트북의 출처 확인" },
    { ...web("W03",week03Lessons[1],[0]), heading:"입력 고정과 체크섬" },
    { ...web("W03",week03Lessons[4],[0]), heading:"다시 실행할 수 있는 산출물 구성" },
  ],
  F1: [textbook(3, 2, "원본 CSV의 키와 결측률 진단")],
  F2: [textbook(3, 3, "정제 모듈의 입력과 기간 단위", [0,2,3])],
  F3: [
    { ...web("W03",week03Lessons[2],[3]), heading:"작품 수와 장르 관계 17,071건" },
    { ...textbook(3,3,"감독·배우·국가별 관계 수와 작품 수",[4]), anchor:undefined },
    { ...textbook(3,6,"장르 보유율의 합이 100%를 넘을 때",[3]), anchor:undefined },
  ],
  G1: [textbook(3, 4, "고정본의 유형별 빈도와 영화 상영 시간", [1,2,3])],
  G2: [textbook(3, 6, "등록 연도별 집계와 불완전한 마지막 해", [0,1,2]),
       textbook(3, 7, "관찰 결과를 과장한 문장 고치기", [0,1,2])],
  G3: [textbook(3, 5, "장르별 등급 구성비와 등급별 길이 비교")],
  H2: [{ ...web("W03",week03Lessons[3],[3]), heading:"설명문 빈도 분석의 기록 항목" }],
};

const sections: Record<string, Section[]> = {
  W03: [web("W03", week03Lessons[5]), { ...notion("NT5",0,[1,2]), heading:"집단별 분포와 산포" }],
  NT5: [{...notion("NT5",0,[0]),heading:"검증 표와 제출 표 나누기"},notion("NT5",1,[1,2])],
  NT52: [notion("NT52",0), notion("NT52",1)],
  NTML: [notion("NTML",2), notion("NTML",3)],
  NT61: [notion("NT61",0)],
  W04: [web("W04",week04Notes[2]),web("W04",week04Notes[3]),web("W04",week04Notes[4],[0,1,2,3])],
  NT9: [web("W04",week04Notes[1]), { ...notion("NT9",0,[0]), heading:"접근 방식에 따른 서비스 선택" }, notion("NT9",1)],
  NTH: [web("W04",week04Notes[5]),{ ...notion("NTH",0,[2,3]), heading:"Windows Docker 실습의 주소와 복제 확인" }],
  W05: [web("W05",week05Notes[0]),web("W05",week05Notes[1]),web("W05",week05Notes[2]),
    { ...notion("NT92",1,[1]), heading:"CSV를 단어처럼 나누면 생기는 문제" }],
  NT92: [web("W05",week05Notes[3]), notion("NT92",0), web("W05",week05Notes[4],[0,1,3]),
    web("W05",week05Notes[5]), notion("NTH",1)],
  W06: [0,1,2,3,4,6,7].map(i => web("W06",week06Notes[i])),
  NTS: [web("W06",week06Notes[5]), notion("NTS",0,[1,2]), notion("NTS",1)],
  NT121: [notion("NT121",0), notion("NT121",1)],
};

// A source can appear under several headings. Show one combined page range in the footer.
function unitSources(refs: SourceRef[]) {
  const pages = new Map<string, Set<number>>();
  for (const ref of refs) {
    if (!ref.pages.length) continue;
    const group = pages.get(ref.sourceId) ?? new Set<number>();
    ref.pages.forEach(page => group.add(page));
    pages.set(ref.sourceId, group);
  }
  return Array.from(pages, ([sourceId, group])=>({sourceId, pages:[...group].sort((a,b)=>a-b)}));
}

function makeUnit(g: Guide): ChapterLesson {
  const [first,second] = g.checks;
  const body = sections[g.id];
  return {
    ...lessonMap[g.id], chapter:g.chapter, title:g.title, intro:g.intro, prerequisiteIds:g.before,
    sections:body, sources:unitSources(body.map(s=>s.source)),
    objectives:g.goals, additionalSections:[{heading:g.example, body:[g.explanation]}],
    codeKind:g.python ? "python" : "diagram", code:g.code, codeNotes:[g.note],
    terms:g.terms, mistakes:g.mistakes, readOrder:g.steps, keyPoints:g.summary,
    check:{question:g.quick[0],answer:g.quick[1]},
    selfChecks:[first,second].map(([question,answer,explanation])=>({question,answer,explanation})),
  };
}
export const chapterLessons: ChapterLesson[] = [
  ...lessons.map(l => {
    const extra = additions[l.id] ?? [];
    return { ...l, chapter:l.topic, sections:[...l.sections,...extra],
      sources:unitSources([...l.sources,...extra.map(s=>s.source)]) };
  }),
  ...guides.map(makeUnit),
];

// Old saved textbook links open the first relevant explanation within the course.
export const textbookRoutes = finalLessons.map((book,i) => ({
  book, home:["E1","B1","F1"][i],
  links:chapterLessons.flatMap(l=>l.sections.filter(s=>s.anchor?.startsWith(book.id+"-"))
    .map(s=>({id:s.anchor!,heading:s.heading,chapter:l.chapter,lessonId:l.id})))
    .sort((a,b)=>a.id.localeCompare(b.id)),
}));
export function chapterUnit(id: string) {
  const dest = textbookRoutes.find(r=>r.book.id===id)?.home ?? id;
  return chapterLessons.find(l=>l.id===dest);
}

// Some source quizzes span multiple chapters. Keep stored IDs and answer keys intact.
export const questionUnits: Record<string,string[]> = {
  A2: ["F26R01Q16", "F26R05Q14"],
  A3: ["F26R02Q10", "F26R02Q16", "F26R03Q16"],
  A4: ["F26R03Q15"],
  A5: ["F26R01Q17", "F26R02Q17", "F26R03Q17", "F26R04Q15", "F26R04Q16", "F26R05Q15"],
  B1: ["F26R01Q12", "F26R01Q13", "F26R01Q14", "F26R01Q34", "F26R02Q09", "F26R02Q13", "F26R02Q34", "F26R03Q10", "F26R03Q12", "F26R03Q13", "F26R03Q34", "F26R04Q01", "F26R04Q10", "F26R05Q02", "F26R05Q11", "F26R05Q12", "F26R05Q34", "N26R04Q01", "N26R04Q02"],
  B2: ["F26R01Q07", "F26R04Q06", "F26R04Q07", "F26R05Q06"],
  B3: ["F26R04Q11", "N26R04Q03"],
  C1: ["F26R01Q15", "F26R01Q35", "F26R01Q39", "F26R02Q14", "F26R02Q15", "F26R02Q18", "F26R02Q35", "F26R03Q14", "F26R03Q35", "F26R03Q39", "F26R04Q12", "F26R04Q13", "F26R04Q14", "F26R04Q34", "F26R04Q39", "F26R05Q16", "F26R05Q18", "F26R05Q35", "W04P01", "W04M01"],
  C2: ["F26R01Q04", "F26R01Q05", "F26R01Q06", "F26R01Q33", "F26R02Q03", "F26R02Q04", "F26R02Q05", "F26R02Q06", "F26R03Q06", "F26R04Q04", "F26R04Q05", "F26R05Q04", "F26R05Q05"],
  C3: ["F26R01Q09", "F26R01Q10", "F26R01Q11", "F26R02Q11", "F26R02Q12", "F26R03Q11", "F26R04Q09", "F26R05Q10", "F26R05Q13"],
  C4: ["X-W4-06"],
  D1: ["F26R02Q26", "F26R03Q26"],
  E1: ["F26R01Q19", "F26R01Q21", "F26R01Q22", "F26R01Q24", "F26R02Q19", "F26R02Q20", "F26R03Q05", "F26R03Q09", "F26R03Q19", "F26R03Q20", "F26R03Q21", "F26R04Q19", "F26R04Q20", "F26R04Q22", "F26R04Q32", "F26R05Q09", "F26R05Q20", "F26R05Q21", "F26R05Q32", "W03M05", "X-W3-01"],
  E2: ["F26R01Q01", "F26R01Q02", "F26R01Q03", "F26R01Q08", "F26R01Q18", "F26R02Q01", "F26R02Q02", "F26R02Q07", "F26R02Q08", "F26R02Q33", "F26R02Q39", "F26R03Q01", "F26R03Q02", "F26R03Q03", "F26R03Q04", "F26R03Q07", "F26R03Q08", "F26R03Q18", "F26R03Q33", "F26R04Q02", "F26R04Q03", "F26R04Q08", "F26R04Q17", "F26R04Q18", "F26R04Q26", "F26R04Q33", "F26R04Q35", "F26R05Q01", "F26R05Q03", "F26R05Q07", "F26R05Q08", "F26R05Q17", "F26R05Q24", "F26R05Q33", "F26R05Q39", "W03P01", "W03M01"],
  F1: ["F26R01Q20", "F26R01Q25", "F26R01Q26", "F26R01Q36", "F26R02Q21", "F26R02Q25", "F26R02Q27", "F26R03Q24", "F26R03Q25", "F26R03Q36", "F26R04Q24", "F26R05Q23", "F26R05Q25", "F26R05Q26", "W03P02", "W03M02"],
  F2: ["F26R01Q23", "F26R01Q27", "F26R02Q24", "F26R02Q28", "F26R03Q22", "F26R03Q27", "F26R04Q21", "F26R05Q27", "F26R05Q28", "W03P03"],
  F3: ["F26R01Q28", "F26R01Q32", "F26R01Q40", "F26R03Q23", "F26R03Q28", "F26R03Q32", "F26R03Q40", "F26R04Q23", "F26R04Q27", "F26R04Q31", "F26R04Q36", "F26R05Q36", "F26R05Q38", "F26R05Q40", "W03M03", "X-W3-02", "X-W3-05"],
  G1: ["F26R01Q29", "F26R01Q30", "F26R01Q38", "F26R02Q29", "F26R02Q30", "F26R02Q31", "F26R02Q36", "F26R03Q29", "F26R03Q30", "F26R04Q25", "F26R04Q28", "F26R04Q29", "F26R05Q19", "F26R05Q29"],
  G2: ["F26R01Q31", "F26R02Q22", "F26R02Q32", "F26R02Q38", "F26R03Q38", "F26R04Q38", "F26R05Q31", "W03P04"],
  G3: ["F26R01Q37", "F26R02Q37", "F26R02Q40", "F26R03Q31", "F26R03Q37", "F26R04Q30", "F26R04Q37", "F26R04Q40", "F26R05Q30", "F26R05Q37", "W03M04"],
  H2: ["F26R02Q23"],
  H3: ["F26R05Q22"],
  NT9: ["W04P02"],
  NT92: ["W05P05", "W05P06", "W05P07", "W05P08", "W05M04", "W05M05", "W05M06", "W05M07", "W05M08", "X-W5-04", "X-W5-05", "X-W5-06", "N26R02Q12", "N26R03Q12", "X-N4-02"],
  NTH: ["W04P07", "W04P08", "W04M07", "W04M08"],
  NTS: ["W06M05"],
  W05: ["N26R02Q04", "N26R01Q14", "N26R02Q06", "N26R03Q22"],
};
const placement = new Map(Object.entries(questionUnits).flatMap(([id,qs])=>qs.map(q=>[q,id] as const)));
export function unitForQuestion(q: Pick<Question,"id"|"lessonId">) {
  return placement.get(q.id) ?? q.lessonId;
}
