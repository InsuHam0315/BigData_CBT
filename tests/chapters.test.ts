import { expect, test } from "vitest";
import { chapterLessons, chapters, questionUnits, textbookRoutes, unitForQuestion } from "../src/content/chapters";
import { allQuestions, finalQuestions, lessonMap, questionMap, sourceMap } from "../src/content";

test("all chapters keep stable progress IDs, study sections and valid references",()=>{
  expect(chapters.map(c=>c.id).join("")).toBe("ABCDEFGHIJKL");
  const ids=new Set(chapterLessons.map(l=>l.id));
  expect(ids.size).toBe(41);
  expect(chapterLessons).toHaveLength(ids.size);
  for(const l of chapterLessons){
    expect(lessonMap[l.id]).toBeDefined();
    expect(l.prerequisiteIds.every(id=>ids.has(id))).toBe(true);
    expect(new Set(l.sources.map(r=>r.sourceId)).size).toBe(l.sources.length);
    expect(l.selfChecks.length).toBeGreaterThanOrEqual(2);
    expect(l.terms.every(t=>t.length===3)).toBe(true);
    expect(l.code && l.check.question && l.intro).toBeTruthy();
    for(const s of l.sections){
      const src=sourceMap[s.source.sourceId];
      expect(src).toBeDefined();
      expect(s.body.length).toBeGreaterThan(0);
      expect(s.webSection || s.source.pages.length).toBeTruthy();
      expect(s.source.pages.every(p=>p>0&&p<=src.pages)).toBe(true);
    }
  }
});

test("all 19 textbook sections have a single primary destination",()=>{
  expect(textbookRoutes.flatMap(r=>r.links)).toHaveLength(19);
  for(const r of textbookRoutes){
    expect(r.links.map(x=>x.id)).toEqual(r.book.sections.map((_,i)=>r.book.id+"-"+i));
  }
});

test("chapter practice and question review use the same unit across split sources",()=>{
  const placed=Object.values(questionUnits).flat();
  expect(new Set(placed).size).toBe(placed.length);
  expect(placed.filter(id=>!questionMap[id])).toEqual([]);
  const ids=new Set(chapterLessons.map(l=>l.id));
  expect(finalQuestions.every(q=>ids.has(unitForQuestion(q)))).toBe(true);
  expect(Object.keys(questionUnits).every(id=>ids.has(id))).toBe(true);
  const withQuestions=new Set(allQuestions.map(unitForQuestion));
  expect([...ids].filter(id=>!withQuestions.has(id))).toEqual([]);
});
