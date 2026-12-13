import { describe, expect, it } from "vitest";
import { questionSection, roundStartPath } from "../src/assessment";
import { allBlueprints, caseMap, lessonMap, questionMap, sourceMap } from "../src/content";
import { webFinalsRounds } from "../src/content/web-finals";
import { grade, newDraft, roundQuestions } from "../src/engine";

describe("web weeks 1–6 finals CBT", () => {
  it("provides three independent 20-question rounds from the six web lessons", () => {
    expect(webFinalsRounds).toHaveLength(3);
    const seen = new Set<string>();
    const expectedSources = ["web1", "web2", "W03", "W04 web", "W05", "W06"];
    for (const round of webFinalsRounds) {
      expect(allBlueprints).toContain(round);
      expect(roundStartPath(round.id)).toBe(`/cbt/finals/${round.number}`);
      const ids = roundQuestions(round);
      expect(ids).toHaveLength(20);
      expect(questionSection(ids)).toBe("cbt");
      const sources = new Set<string>();
      let longestCorrect = 0;
      for (const id of ids) {
        const q = questionMap[id];
        expect(seen.has(q.stem)).toBe(false);
        seen.add(q.stem);
        expect(lessonMap[q.lessonId]).toBeDefined();
        expect(caseMap[q.caseId]).toBeDefined();
        expect(q.explanation.length).toBeGreaterThan(0);
        expect(q.kind).toBe("choice");
        expect(new Set(q.choices?.map(choice => choice.text)).size).toBe(4);
        const lengths = q.choices!.map(choice => [choice.text.replace(/\s/g, "").length, grade(q, choice.id)] as const);
        expect(lengths.filter(([, correct]) => correct)).toHaveLength(1);
        const correctLength = lengths.find(([, correct]) => correct)![0];
        if (correctLength > Math.max(...lengths.filter(([, correct]) => !correct).map(([length]) => length))) longestCorrect++;
        for (const ref of q.sources) {
          sources.add(ref.sourceId);
          expect(ref.pages.every(page => page > 0 && page <= sourceMap[ref.sourceId].pages)).toBe(true);
        }
        if (q.lessonId === "W04" && q.webSection) sources.add("W04 web");
      }
      expect([...sources].sort()).toEqual([...expectedSources].sort());
      expect(longestCorrect).toBeLessThanOrEqual(5);
      const draft = newDraft("tester", "practice", round.title, ids, 0);
      const correctPositions = Array(4).fill(0);
      for (const id of ids) {
        const position = draft.choiceOrders[id].indexOf(questionMap[id].correctId!);
        expect(position).toBeGreaterThanOrEqual(0);
        correctPositions[position]++;
      }
      expect(correctPositions).toEqual([5, 5, 5, 5]);
    }
    expect(seen.size).toBe(60);
  });
});
