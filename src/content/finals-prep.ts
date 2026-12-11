import type { CaseStudy, ExamBlueprint, Lesson, Question, Source, Topic } from "../types";
import { week03Lessons, week03Summary } from "./web-week03";
import { week04Notes, week04Summary } from "./web-week04";
import { week05Notes, week05Summary } from "./web-week05";
import { week06Notes, week06Summary } from "./web-week06";
import { week04Practice, week04Mock, type FinalsItem } from "./finals-week04-items";
import { week05Practice, week05Mock } from "./finals-week05-items";
import { week06Practice, week06Mock } from "./finals-week06-items";

export const finalsPrepPath = "/finals";
export const finalsWeek03Id = "W03";
export const finalsWeek03Topic = "W3";
export const finalsWeek04Id = "W04";
export const finalsWeek04Topic = "W4";
export const finalsWeek05Id = "W05";
export const finalsWeek05Topic = "W5";
export const finalsWeek06Id = "W06";
export const finalsWeek06Topic = "W6";

type Item = FinalsItem;
const practice: Item[] = [
  [[2, 3, 7], "누군가 올린 Kaggle 노트북이 실행된다. 이 노트북과 같은 입력으로 결과를 재현하려면 무엇을 먼저 확인할까?", ["노트북에 붙은 별점과 작성자의 활동 기간", "데이터의 출처·버전과 노트북이 읽은 실제 파일", "차트 테마와 노트북의 출력 행 수", "Competition의 리더보드와 최고 점수"], 1, "코드는 입력 데이터를 사용하는 실행 문서다. 출처와 파일 버전을 확인해야 같은 입력으로 결과를 재현할 수 있다."],
  [[7, 8, 9], "CSV의 제목은 같지만 show_id가 다른 두 행이 있다. 삭제 여부를 어떻게 판단할까?", ["두 행을 제목으로 묶고 등록일이 빠른 행만 남긴다.", "두 행의 장르를 합쳐 show_id 하나를 새로 붙인다.", "관찰 단위와 ID 규칙을 확인하고 동명 작품과 키 중복을 구분한다.", "두 행을 원본에서 지운 후 분석용 사본을 만든다."], 2, "제목은 표시 이름이고 show_id는 작품을 구분한다. 실제 키 충돌이나 같은 작품의 중복인지 확인한 뒤 처리한다."],
  [[9, 10], "기간을 숫자로 분리한 표에서 두 영화와 한 시리즈의 길이를 보고한다. 어느 요약이 맞나?", ["영화 평균 100분, 시리즈 3시즌", "전체 평균 약 67.7분", "세 작품의 중앙값 90시즌", "영화와 시리즈를 모두 분 단위로 합산해 203분"], 0, "영화 90분과 110분의 평균은 100분이다. 시즌 수는 별도 단위이므로 별도 요약한다.", {columns:["유형","기간"],rows:[["영화","90분"],["시리즈","3시즌"],["영화","110분"]]}],
  [[14, 15, 17], "최근 연도에 카탈로그 등록 건수가 줄었다. 전략 변화라고 보고하기 전에 무엇을 확인하나?", ["표에 나온 작품 제목의 평균 글자 수", "차트의 가로축이 균등 간격으로 배치됐는지", "동일 장르에 속한 작품의 개수만", "연도별 관측 종료일과 삭제된 작품의 포함 여부"], 3, "연도의 일부만 집계됐거나 사라진 작품이 빠졌다면 집계가 달라질 수 있다. 관측 범위를 비교하고 전략은 추가 자료로 검토한다."],
  [[18, 19], "타이타닉 테스트 파일에 승객 ID와 특성만 있다. 무엇을 이 파일만으로 정확히 확인할 수 있는가?", ["입력 변수의 열과 결측 현황", "전체 승객의 실제 생존율", "예측과 실제 결과의 일치율", "3등급 승객 중 실제 생존자 수"], 0, "입력값과 구조를 프로파일링할 수 있다. 실제 생존 결과를 집계하려면 Survived가 관측된 자료가 필요하다."],
  [[18, 19, 20], "120명 중 48명이 생존했고 나이가 기록된 승객은 95명이다. 두 분석의 분모로 적절한 것은?", ["생존율 95명, 나이 분포 120명", "생존율 120명, 나이 분포 95명", "생존율 48명, 나이 분포 95명", "생존율 120명, 나이 분포 48명"], 1, "생존 결과가 전체에 있으면 생존율은 48÷120이다. 나이 분포의 관측 기준은 기록된 95명이다."],
  [[19, 20], "등급별 요금 박스플롯에서 showfliers=False를 설정했다. 보고 내용으로 맞는 것은?", ["극단 요금을 원본 CSV에서 삭제했다.", "모든 값이 수염 안에 있도록 요금을 대체했다.", "수염 밖 개별 점을 숨겼고 요금 데이터는 그대로다.", "결측 요금을 등급별 중앙값으로 채웠다."], 2, "showfliers는 차트의 표시 옵션이다. 파일을 바꾸거나 요금을 대체하는 처리가 아니다."],
  [[18, 19, 20], "교차표에서 두 집단의 생존율 차이가 뚜렷하다. 결과 문장으로 적절한 것은?", ["객실 등급을 바꾸면 생존 여부가 반드시 바뀐다.", "이 결과로 test.csv의 승객별 생존 여부를 안다.", "양쪽을 합치면 집단별 차이의 원인을 확인할 수 있다.", "관측된 두 집단의 비율에 차이가 있었다."], 3, "집단 차이는 자료의 관찰 결과다. 개인별 결과나 인과 효과를 이 표만으로 확정할 수 없다."],
];
const mock: Item[] = [
  [[6, 7, 8], "보고서와 같은 수업용 고정 파일을 받았는지 시험한다. 어떤 검사가 가장 직접적인가?", ["파일 이름과 확장자를 비교한다.", "압축을 푼 뒤 차트 제목을 비교한다.", "지정된 체크섬을 내려받은 파일의 값과 비교한다.", "열 이름의 가나다순으로 비교한다."], 2, "해시는 지정된 파일 바이트가 같은지 확인하는 수단이다. 원출처와 수집 시점·범위는 메타데이터로 별도 확인한다."],
  [[8, 9, 11], "배우가 미기록인 작품이 12개다. 전 작품 유형 분포와 배우별 출연 수를 함께 낼 때 적절한 계획은?", ["유형 분포는 전체를 쓰고 배우 순위는 미기록을 따로 보고한다.", "정의가 같아지도록 두 분석 모두 미기록 작품을 없앤다.", "모든 미기록에 최다 출연 배우를 채운다.", "배우가 미기록인 작품만 따로 빼서 유형 비율의 분모로 쓴다."], 0, "질문의 필수 열에 맞춰 유효 N을 선택한다. 전체 유형 분포에는 배우 이름이 필요하지 않다."],
  [[6, 10, 12], "전체 작품 4편 중 드라마 3편, 코미디 2편이며 장르 관계가 총 5건이다. 드라마의 작품 보유율은?", ["20%", "40%", "60%", "75%"], 3, "작품 보유율의 분모는 작품 4편이다. 3÷4=75%다. 관계에서의 점유율을 묻는 경우 분모가 5건이 된다."],
  [[12, 13], "장르별로 등급 A 비중이 높은 곳을 찾는다. 표에 대한 판단이 맞는 것은?", ["드라마가 높다. A 등급 관계 36건이 15건보다 많다.", "코미디가 높다. 15/30은 36/120보다 크다.", "두 장르는 A 합계 51건을 각자 분모로 써야 한다.", "등급 A 합계가 없으므로 교차표로 비교할 수 없다."], 1, "장르 안에서의 구성비는 각 행의 합을 분모로 사용한다. 드라마 30%, 코미디 50%다.", {columns:["장르","A 등급","해당 장르 전체"],rows:[["드라마","36","120"],["코미디","15","30"]]}],
  [[5, 14, 15, 17], "카탈로그에서 상위 분류를 골라 시청자가 가장 선호한 장르를 발표하려 한다. 어떤 보완이 필요한가?", ["상위 분류 이름을 하나의 단어로 줄인다.", "작품 등록일을 제작 연도로 대체한 뒤 발표한다.", "선호의 정의를 정하고 시청·평점 등 이용 행동을 구한다.", "한 작품에 있는 장르 중 첫 항목만 남겨 발표한다."], 2, "목록 수록 빈도는 카탈로그 구성이다. 이용자의 선호를 측정하려면 목적에 맞는 행동 자료가 필요하다."],
  [[18, 19], "0과 1로 이루어진 Survived를 묶어 집계했다. 집단별 인원·생존자·생존율을 순서대로 내는 식은?", ["sum → size → mean", "size → sum → mean", "mean → sum → size", "size → mean → sum"], 1, "집단의 모든 결과가 0 또는 1이면 size가 인원, sum이 1의 개수, mean이 생존자 수 ÷ 집단 인원이다."],
  [[18, 19, 20], "실제 나이가 없는 30명에 평균 나이 28세를 넣고 히스토그램을 그렸다. 어떻게 해석해야 할까?", ["28세가 들어가는 구간에 대체 데이터 30건이 추가됐다.", "28세가 들어가지 않는 모든 구간에도 30건씩 추가됐다.", "결측이 사라졌으니 원래 관측 분포가 복원됐다.", "대체 전후의 유효 관측 N은 모두 30명 늘어났다."], 0, "대체값은 실제 관측이 아니다. 하나의 값을 반복 삽입하면 그 구간 높이가 인위적으로 증가한다."],
  [[18, 19, 20], "승객 한 명에 SibSp=1, Parch=2가 기록돼 있다. FamilySize를 어떻게 보고할까?", ["3, 기록된 동행 가족만 집계", "2, Parch가 더 크므로 이를 사용", "4, 동일 예약의 가족 전체가 확인됨", "4, 기록된 동행 유형의 인원에 본인을 포함"], 3, "1+2+1=4다. 원자료에 기록된 동행 특성의 파생값으로, 가족·예약 관계 전체를 복원하지는 않는다."],
];

const units = [
  {id:finalsWeek03Id, topic:finalsWeek03Topic, title:"3주차 · 넷플릭스와 타이타닉 EDA", subtitle:"프로파일링, 분모와 차트 해석",
    pdfPages:90, refs:[2,6,8,10,12,14,18,19,20], notes:week03Lessons, summary:week03Summary, practice, mock},
  {id:finalsWeek04Id, topic:finalsWeek04Topic, title:"4주차 · Hadoop과 HDFS", subtitle:"아키텍처, 복제, 장애 대응, Hyper‑V 실습",
    pdfPages:15, refs:[2,3,4,5,6,7], notes:week04Notes, summary:week04Summary, practice:week04Practice, mock:week04Mock},
  {id:finalsWeek05Id, topic:finalsWeek05Topic, title:"5주차 · Hadoop Streaming WordCount", subtitle:"키별 집계, 분산 실행, 입력 규모별 시간",
    pdfPages:10, refs:[2,3,4,5,6,7,8,9], notes:week05Notes, summary:week05Summary, practice:week05Practice, mock:week05Mock},
  {id:finalsWeek06Id, topic:finalsWeek06Topic, title:"6주차 · 맵리듀스 프로그래밍", subtitle:"셔플, Combiner, Partitioner, 대표 패턴, 카운터",
    pdfPages:14, refs:[2,3,4,5,6,7,8,9,10,11,12], notes:week06Notes, summary:week06Summary, practice:week06Practice, mock:week06Mock},
] as const;
export const finalsPrepTopics: Topic[] = units.map(unit => ({id:unit.topic,title:unit.title,subtitle:unit.subtitle}));
export const finalsPrepSources: Source[] = units.map(unit => ({
  id:unit.id, filename:`웹사이트-week-${unit.id.slice(1)}.pdf`, role:"primary", pages:unit.pdfPages,
}));

export function isFinalsPrepQuestion(id: string) {
  return /^W0[3-6][PM]0[1-8]$/.test(id);
}

export const finalsPrepRounds = [
  {id:"week03-practice", title:"3주차 CBT 연습", mode:"practice", unitCount:1},
  {id:"week03-mock", title:"3주차 미니 모의고사", mode:"exam", unitCount:1},
  {id:"weeks03-04-practice", title:"3·4주차 종합 CBT", mode:"practice", unitCount:2},
  {id:"weeks03-04-mock", title:"3·4주차 종합 모의고사", mode:"exam", unitCount:2},
  {id:"weeks03-05-practice", title:"3~5주차 종합 CBT", mode:"practice", unitCount:3},
  {id:"weeks03-05-mock", title:"3~5주차 종합 모의고사", mode:"exam", unitCount:3},
  {id:"weeks03-06-practice", title:"3~6주차 종합 CBT", mode:"practice", unitCount:4},
  {id:"weeks03-06-mock", title:"3~6주차 종합 모의고사", mode:"exam", unitCount:4},
] as const;

const optionIds = ["A", "B", "C", "D"];
function buildItems(unit: typeof units[number], mode: "practice" | "exam"): Question[] {
  const {id:sourceId, topic} = unit;
  const items = mode === "practice" ? unit.practice : unit.mock;
  return items.map(([pages, stem, options, correct, explanation, exhibit, webSection], index) => ({
    id:`${sourceId}${mode === "practice" ? "P" : "M"}0${index + 1}`,
    caseId:sourceId, lessonId:sourceId, topic,
    kind:"choice", difficulty:"보통", skill:exhibit?.code ? "코드 읽기" : exhibit ? "표 해석" : "개념 적용", mistake:"개념",
    stem, choices:options.map((option, i) => ({id:optionIds[i], text:option, reason:i===correct ? explanation : ""})),
    correctId:optionIds[correct], explanation, steps:[], commonError:"",
    sources:pages.length ? [{sourceId, pages}] : [], webSection, origin:"직접 작성한 예상 연습문제", exhibit,
  }));
}
const practiceBanks = units.map(unit => buildItems(unit, "practice"));
const mockBanks = units.map(unit => buildItems(unit, "exam"));
export const finalsPrepQuestions = [...practiceBanks.flat(), ...mockBanks.flat()];

export const finalsPrepBlueprints: ExamBlueprint[] = finalsPrepRounds.map(round => {
  const banks = (round.mode === "practice" ? practiceBanks : mockBanks).slice(0,round.unitCount);
  const questions = banks[0].flatMap((_, i) => banks.map(bank => bank[i]));
  return {
    id:round.id, title:round.title, description:units.slice(0,round.unitCount).map(unit=>unit.subtitle).join(" · "),
    defaultCount:questions.length, defaultMinutes:round.unitCount * 12,
    caseIds:units.slice(0,round.unitCount).map(unit=>unit.id), questionIds:questions.map(q=>q.id),
  };
});

export const finalsPrepLessons: Lesson[] = units.map(unit => ({
  id:unit.id, topic:unit.topic, title:unit.title, intro:unit.subtitle, minutes:15,
  prerequisiteIds:[], walkthrough:[], workedExamples:[], codeKind:"python", selfChecks:[],
  keyPoints:unit.summary.map(point=>point.meaning), tags:[], objectives:[], sections:[], additionalSections:[],
  corrections:[], terms:unit.notes.flatMap(lesson=>lesson.points.map(([term, meaning])=>[term, meaning])),
  code:"", codeNotes:[], readOrder:[], mistakes:[],
  check:{question:unit.practice[0][1], answer:unit.practice[0][4]},
  caseIds:[unit.id], sources:[{sourceId:unit.id,pages:[...unit.refs]}], supplements:[],
}));

export const finalsPrepCases: CaseStudy[] = finalsPrepLessons.map(lesson => ({
  id:lesson.id, topic:lesson.topic, title:lesson.title, lessonId:lesson.id, scenario:lesson.intro,
  unit:"문제별 표기", validN:0, exclusions:"", assumptions:[], synthetic:true, numericOrigin:"문항 표는 풀이용 예시",
  columns:[], rows:[], code:"", codeNotes:[], guide:[], sources:lesson.sources, supplements:[],
  questionIds:finalsPrepQuestions.filter(q=>q.caseId===lesson.id).map(q=>q.id),
}));
