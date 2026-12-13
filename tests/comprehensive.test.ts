import { expect, it } from "vitest";
import { allTopics, comprehensiveBlueprints, questionMap, lessonMap, caseMap, sourceMap } from "../src/content";
import { newDraft, roundQuestions, scoreDraft } from "../src/engine";
import { assessmentEntryPath } from "../src/assessment";

it("covers every topic in five CBT and five mock papers with no repeated questions", () => {
  expect(comprehensiveBlueprints).toHaveLength(10);
  for (const mode of ["practice", "exam"]) {
    expect(comprehensiveBlueprints.filter(b => b.mode === mode).map(b => b.number).sort()).toEqual([1,2,3,4,5]);
  }
  const stems = new Set<string>();
  const seen = new Set<string>();
  for (const round of comprehensiveBlueprints) {
    const exam = round.mode === "exam";
    const prefix = exam ? "/mock/all-mock" : "/cbt/all-practice";
    expect(assessmentEntryPath(exam ? "cbt" : "mock", round.id)).toBe(prefix + (round.number > 1 ? "-" + round.number : ""));
    const ids = roundQuestions(round);
    expect(ids).toHaveLength(40);
    expect(new Set(ids.map(id => questionMap[id].topic))).toEqual(new Set(allTopics.map(t=>t.id)));
    const draft = newDraft("test", exam ? "exam" : "practice", round.title, ids, 60, true);
    const positions = [0,0,0,0];
    for (const id of ids) {
      const q = questionMap[id];
      expect(seen.has(id)).toBe(false);
      seen.add(id);
      const stem = q.stem.toLowerCase().replace(/[^가-힣a-z0-9]/g, "");
      expect(stems.has(stem), q.stem).toBe(false);
      stems.add(stem);
      expect(q.choices).toHaveLength(4);
      expect(q.explanation.trim()).not.toBe("");
      expect(lessonMap[q.lessonId].topic).toBe(q.topic);
      expect(caseMap[q.caseId].topic).toBe(q.topic);
      for (const ref of q.sources) {
        expect(ref.pages.every(p => p > 0 && p <= sourceMap[ref.sourceId].pages)).toBe(true);
      }
      expect(q.kind).toBe("choice");
      expect(new Set(q.choices?.map(c=>c.text)).size).toBe(4);
      draft.answers[id] = q.correctId!;
      positions[draft.choiceOrders[id].indexOf(q.correctId!)]++;
    }
    expect(positions).toEqual([10,10,10,10]);
    expect(scoreDraft(draft).correct).toBe(40);
  }
});
