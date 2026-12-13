import { describe, expect, it } from "vitest";
import { assessmentEntryPath, questionSection } from "../src/assessment";
import { lateNotionBlueprints, lateNotionQuestions, lateNotionSources, lateNotionUnits,
  lessonMap, questionMap, sourceMap } from "../src/content";
import { newDraft, roundQuestions, scoreDraft, shuffle } from "../src/engine";

describe("November Notion CBT", () => {
  it("covers three comprehensive rounds and the separate week 5 attachment", () => {
    expect(lateNotionBlueprints).toHaveLength(4);
    expect(new Set(lateNotionQuestions.map(q => q.id)).size).toBe(80);
    expect(new Set(lateNotionQuestions.map(q => q.stem)).size).toBe(80);
    expect(new Set(lateNotionQuestions.flatMap(q => q.sources.map(ref => ref.sourceId))))
      .toEqual(new Set(lateNotionSources.map(source => source.id)));

    for (const round of lateNotionBlueprints) {
      const ids = roundQuestions(round);
      const items = ids.map(id => questionMap[id]);
      const attachment = round.id === "late-notion-4";
      expect(ids).toHaveLength(attachment ? 8 : 24);
      expect(questionSection(ids)).toBe("cbt");
      expect(assessmentEntryPath("mock", round.id)).toBe(`/cbt/${round.id}`);
      expect(items.filter(q => sourceMap[q.sources[0].sourceId].role === "primary")).toHaveLength(attachment ? 8 : 21);
      expect(lateNotionUnits.map(unit => items.filter(q => q.topic === unit.topic).length))
        .toEqual(lateNotionUnits.map(u => u.id === "NTML" ? (attachment ? 8 : 0) : (attachment ? 0 : 3)));
      expect(["A", "B", "C", "D"].map(id => items.filter(q => q.correctId === id).length))
        .toEqual(attachment ? [2, 2, 2, 2] : [6, 6, 6, 6]);

      for (const question of items) {
        expect(new Set(question.choices?.map(choice => choice.text)).size).toBe(4);
        expect(lessonMap[question.lessonId].topic).toBe(question.topic);
        for (const ref of question.sources) {
          expect(ref.pages.length).toBeGreaterThan(0);
          expect(ref.pages.every(page => page >= 1 && page <= sourceMap[ref.sourceId].pages)).toBe(true);
        }
        expect(question.exhibit?.rows.every(row => row.length === question.exhibit?.columns.length) ?? true).toBe(true);
      }
    }
  });

  it("grades a round after shuffling questions and choices independently", () => {
    const round = lateNotionBlueprints[0];
    const ids = shuffle(roundQuestions(round), () => 0);
    const draft = newDraft("fixture", "practice", round.title, ids, round.defaultMinutes, true);
    expect(draft.questionIds).not.toEqual(roundQuestions(round));
    expect(draft.endsAt).toBeNull();
    const positions = Array(4).fill(0);
    for (const id of ids) {
      const correct = questionMap[id].correctId!;
      positions[draft.choiceOrders[id].indexOf(correct)]++;
      draft.answers[id] = correct;
    }
    expect(positions).toEqual([6, 6, 6, 6]);
    expect(scoreDraft(draft).correct).toBe(24);
  });
});
