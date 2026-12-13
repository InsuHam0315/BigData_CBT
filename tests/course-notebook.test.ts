import {describe,expect,it} from 'vitest';
import {notebookDocuments} from '../src/notebook';
import {courseNotebooks} from '../src/content/course-notebook';
import {chapters,chapterLessons} from '../src/content/chapters';
import figures from '../src/content/source-figures.json';

const sections=courseNotebooks.flatMap(d=>d.sections);
const blocks=sections.flatMap(s=>s.blocks);
const units=courseNotebooks.flatMap(d=>d.chapters);

describe('전 범위 필기용 핵심노트',()=>{
  it('follows the classroom order with one summary per unit',()=>{
    expect(courseNotebooks.map(b=>b.id)).toEqual(chapters.map(c=>c.id));
    expect(units.map(c=>c.id)).toEqual(chapterLessons.map(l=>l.id));
    for(const book of courseNotebooks){
      expect(book.chapters.flatMap(c=>c.sectionIds)).toEqual(book.sections.map(s=>s.id));
      book.chapters.forEach((c,i)=>{
        const l=chapterLessons.find(l=>l.id===c.id)!;
        expect(c.title).toEqual(book.id+(i+1)+' · '+l.title);
        expect(c.points.length).toBeGreaterThanOrEqual(3);
        expect(c.sectionIds.length).toBeGreaterThan(0);
        for(const [j,s] of l.sections.entries()){
          const group=book.sections.find(g=>g.id===l.id+'-section-'+j)!;
          expect(group.lessonIndex).toBe(j);
          expect(group.title).toBe(s.heading);
          expect(group.pages).toEqual(s.source.pages);
          if(s.pairs){
            expect(group.blocks.map(b=>b.kind==='note'?[b.term,[b.meaning,...b.points].join(' ')]:null)).toEqual(s.pairs);
          }else if(s.source.sourceId==='FINAL19')expect(group.blocks.length).toBeGreaterThan(0);
          for(const block of group.blocks){
            expect(block.pages).toEqual(s.source.pages);
            expect(block.highlightIds).toEqual([]);
          }
        }
      });
    }
  });
  it('marks recommendations separately from actual source highlights in every unit',()=>{
    for(const unit of units){
      const body=sections.filter(s=>unit.sectionIds.includes(s.id)).flatMap(s=>s.blocks);
      for(const entries of [body,unit.points]){
        const picks=entries.filter(b=>b.recommended);
        expect(picks.length,unit.id).toBeGreaterThan(0);
        expect(picks.every(b=>!b.highlightIds.length)).toBe(true);
      }
    }
  });
  it('keeps every original block, correction, highlight, chart and source page once',()=>{
    const ids=[...units,...sections,...blocks].map(item=>item.id);
    expect(new Set(ids).size).toBe(ids.length);
    const summaries=units.flatMap(c=>c.points);
    for(const doc of notebookDocuments){
      for(const point of doc.chapters.flatMap(c=>c.points))expect(summaries.filter(p=>p.term===point.term&&p.meaning===point.meaning)).toHaveLength(1);
      for(const original of doc.sections.flatMap(s=>s.blocks)){
        const block=blocks.find(b=>b.id===original.id)!;
        expect(block).toMatchObject(original);
        expect(block.link?.to).toBe('/handouts/'+doc.id+'?page='+original.pages[0]);
      }
    }
    for(const figure of figures){
      expect(sections.filter(s=>s.figureId===figure.id||s.id===figure.sectionId)).toHaveLength(1);
    }
  });
  it('includes worked tables and flows through the last unit without attributing new highlights',()=>{
    for(const book of courseNotebooks.slice(8)){
      for(const c of book.chapters){
        const entries=book.sections.filter(s=>c.sectionIds.includes(s.id)).flatMap(s=>s.blocks);
        expect(entries.map(b=>b.kind)).toEqual(expect.arrayContaining(['table','flow','note']));
        expect(entries.every(b=>!b.highlightIds.length&&!b.link)).toBe(true);
        expect(c.points.every(p=>!p.highlightIds.length)).toBe(true);
      }
    }
  });
});
