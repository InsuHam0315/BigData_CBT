import { expect, it } from "vitest";
import { allTopics, comprehensiveBlueprints, questionMap } from "../src/content";
import { newDraft, roundQuestions, scoreDraft } from "../src/engine";
import { assessmentEntryPath } from "../src/assessment";

it("covers every topic in two disjoint four-choice papers", () => {
  const seen = new Set<string>();
  for (const round of comprehensiveBlueprints) {
    const exam = round.id === "all-mock";
    expect(assessmentEntryPath(exam ? "cbt" : "mock", round.id)).toBe(exam ? "/mock/all-mock" : "/cbt/all-practice");
    const ids = roundQuestions(round);
    expect(ids).toHaveLength(40);
    expect(new Set(ids.map(id => questionMap[id].topic))).toEqual(new Set(allTopics.map(t=>t.id)));
    const draft = newDraft("test", exam ? "exam" : "practice", round.title, ids, 60, true);
    const positions = [0,0,0,0];
    for (const id of ids) {
      const q = questionMap[id];
      expect(seen.has(id)).toBe(false);
      seen.add(id);
      expect(q.kind).toBe("choice");
      expect(new Set(q.choices?.map(c=>c.text)).size).toBe(4);
      draft.answers[id] = q.correctId!;
      positions[draft.choiceOrders[id].indexOf(q.correctId!)]++;
    }
    expect(positions).toEqual([10,10,10,10]);
    expect(scoreDraft(draft).correct).toBe(40);
  }
});
