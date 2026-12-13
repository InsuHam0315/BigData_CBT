import { blueprints, comprehensiveBlueprints, courseBlueprints, finalBlueprints, lateNotionBlueprints } from "./content";
import { finalsPrepBlueprints, finalsPrepPath } from "./content/finals-prep";

export function assessmentCatalog(section: "cbt" | "mock") {
  const practice = section === "cbt";
  const whole = comprehensiveBlueprints
    .filter(b => b.mode === (practice ? "practice" : "exam"))
    .sort((a, b) => a.number - b.number)
    .map(b => ({ ...b, label: b.title, to: `/${section}/${b.id}` }));
  const weeks = finalsPrepBlueprints.filter(b => b.id.endsWith(practice ? "-practice" : "-mock"));
  return {
    whole,
    groups: [
      { title: "웹 교안", items: weeks.map(b => ({ label: b.title, to: `${finalsPrepPath}/${b.id}`, count: b.defaultCount })) },
      ...(practice ? [{ title: "노션 강의자료", items: lateNotionBlueprints.map(b => ({
        label: b.id === "late-notion-4" ? "5주차 첨부 · 머신러닝 CBT" : b.title,
        to: `/cbt/${b.id}`, count: b.defaultCount,
      })) }] : []),
      { title: practice ? "1~3장 보충 강의" : "수업 필기본 4개", items: (practice ? finalBlueprints : courseBlueprints).map((b,i) => ({
        label: `${practice ? "1~3장 CBT" : "필기본 모의고사"} ${i + 1}회차`, to: `/${section}/${b.id}`, count: b.defaultCount,
      })) },
      { title: "자료 해석 · A~H", items: blueprints.map((b,i) => ({
        label: `사례형 ${practice ? "연습" : "모의고사"} ${i + 1}회차`, to: `/${section}/${b.id}`, count: b.defaultCount,
      })) },
    ],
  };
}
