import {useEffect,useMemo,useState} from 'react';
import {Link,useLocation,useSearchParams} from 'react-router-dom';
import {ArrowLeft,ArrowRight,BookOpen,Copy,FileText,List,Printer,Search} from 'lucide-react';
import {notebookDocuments,filterBlock,blockText,summaryText,type NoteBlock,type NoteChapter,type NotePoint,type NoteSection} from '../notebook';
import {ChapterSummary,TeacherBadge,FocusBadge} from '../components/ChapterSummary';
import {Heading,BookmarkButton} from '../components/UI';
import {formatPages} from '../components/Materials';
import './Notebook.css';
import {SourceFigure,sourceFigures} from '../components/SourceFigure';
import {courseLessonDocument} from '../content';
import {useStudy} from '../context';
import {readLesson,readChapter} from '../storage';
import {courseNotebooks,type NotebookBook} from '../content/course-notebook';
import { chapterLessons as lessons, chapters as topics, chapterUnit, type ChapterLesson } from '../content/chapters';
import { codeExamples } from '../content/chapter-code';
import { UnitStart,UnitEnd } from './Classroom';
import { ChapterSection } from '../components/ChapterStudy';
function Evidence({document,block}:{document:NotebookBook;block:NoteBlock}){
 const {pages,link}=block;
 if(!link&&courseNotebooks.includes(document))return null;
 return <Link className="notebook-evidence" to={link?.to??`/handouts/${document.id}?page=${pages[0]}`}><FileText size={13}/>{link?.label??'원본'}{pages.length?' p'+formatPages(pages):''} ↗</Link>;
}

function Block({block,document}:{block:NoteBlock;document:NotebookBook}){
 const teacher=!!block.highlightIds.length;
 const kind=teacher?' teacher-entry':block.recommended?' focus-entry':'';
 const badge=teacher?<TeacherBadge/>:block.recommended?<FocusBadge/>:null;
 if(block.kind==='note')return <div className={`note-entry${kind}`} id={block.id}>
  <p className="note-definition"><strong className={teacher?'teacher-term':''}>{block.term}</strong><span aria-hidden="true">: </span>{block.meaning}{badge}</p>
  {!!block.points.length&&<ul>{block.points.map((point,i)=><li key={i}>{point}</li>)}</ul>}
  {block.correction&&<p className="note-correction"><strong>바로잡기: </strong>{block.correction.text}{block.correction.url&&<> <a href={block.correction.url} target="_blank" rel="noopener noreferrer">확인 근거 ↗</a></>}</p>}
  <Evidence document={document} block={block}/>
 </div>;
 if(block.kind==='flow')return <figure className={`note-flow${kind}`} id={block.id}>
  <figcaption><strong className={teacher?'teacher-term':''}>{block.title}</strong>{badge}</figcaption>
  <ol>{block.steps.map((step,i)=><li key={step+i}><span className="flow-index">{String(i+1).padStart(2,'0')}</span><span>{step}</span>{i<block.steps.length-1&&<ArrowRight size={17} className="flow-arrow" aria-hidden="true"/>}</li>)}</ol>
  {block.note&&<p className="note-table-tip">{block.note}</p>}<Evidence document={document} block={block}/>
 </figure>;
 return <figure className={`note-table${kind}`} id={block.id}>
  <figcaption><strong className={teacher?'teacher-term':''}>{block.title}</strong>{badge}</figcaption>
  <div className="note-table-scroll" role="region" aria-label={block.title+' 표'} tabIndex={0}><table><thead><tr>{block.columns.map(c=><th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{block.rows.map((row,i)=><tr key={i} className={row.highlightIds.length?'teacher-row':''}>{row.cells.map((cell,j)=>j===0?<th key={j} scope="row"><span className={row.highlightIds.length?'teacher-term':''}>{cell}</span>{!!row.highlightIds.length&&<TeacherBadge/>}</th>:<td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>
  {block.note&&<p className="note-table-tip">{block.note}</p>}<Evidence document={document} block={block}/>
 </figure>;
}

type VisibleUnit={document:NotebookBook;chapter:NoteChapter;points:NotePoint[];sections:NoteSection[];lesson?:ChapterLesson;extras:boolean};
function NoteSectionView({unit,section,query,filtered}:{unit:VisibleUnit;section:NoteSection;query:string;filtered:boolean}){
 const {lesson,document}=unit;
 const index=section.lessonIndex;
 const blocks=section.blocks.length?<div className="notebook-blocks">
   {section.blocks.map(block=><Block key={block.id} document={document} block={block}/>)}
   {!filtered&&sourceFigures.filter(f=>(section.figureId?f.id===section.figureId:f.sectionId===section.id)
      &&(!query.trim()||(f.title+' '+f.axes+' '+f.steps.join(' ')).toLocaleLowerCase('ko').includes(query.trim().toLocaleLowerCase('ko'))))
      .map(f=><SourceFigure key={f.id} id={f.id}/>)}
 </div>:null;
 if(lesson&&index!==undefined){
   const source=lesson.sections[index];
   if(!filtered)return <ChapterSection section={source} index={index} lessonId={lesson.id} expanded={!!query}>{blocks}</ChapterSection>;
 }
 return <section className="notebook-section" id={section.id}><h3>{section.title}</h3>{blocks}</section>;
}

function ChapterView({unit,summaryOnly,query,teacherOnly,focusOnly}:{unit:VisibleUnit;summaryOnly:boolean;query:string;teacherOnly:boolean;focusOnly:boolean}){
 const {document,chapter,points,sections,lesson,extras}=unit;
 const filtered=teacherOnly||focusOnly;
 const full=lesson&&!summaryOnly&&!filtered&&extras;
 // Place the longer lecture notes directly beneath the matching definitions.
 const groups:NoteSection[][]=[];
 for(const section of sections){
   if(section.blocks.length||!groups.length)groups.push([]);
   groups.at(-1)!.push(section);
 }
 const render=(s:NoteSection)=><NoteSectionView key={s.id} unit={unit} section={s} query={query} filtered={filtered}/>;
 return <article className={'notebook-chapter'+(lesson?' chapter-unit':'')} id={chapter.id} data-lesson-id={lesson?.id}>
  <header className="notebook-chapter-title">
    <span className="eyebrow">{document.title}</span><h2>{chapter.title}</h2>
    {lesson&&<BookmarkButton targetId={lesson.id} kind="lesson"/>}
    {lesson&&(summaryOnly||filtered||query)&&<Link className="notebook-jumps" to={'/lessons/'+lesson.id}>이 단원 전체 보기 →</Link>}
  </header>
  {full&&<UnitStart lesson={lesson}/>}
  {!summaryOnly&&groups.map(([first,...rest])=><div key={first.id}>
   {render(first)}
   {!!rest.length&&<details className="note-more" open={!!query||undefined}>
     <summary>{first.title} · 상세 필기 {rest.length}개</summary>{rest.map(render)}
   </details>}
  </div>)}
  {full&&<UnitEnd lesson={lesson} searching={!!query}/>}
  {!!points.length&&<ChapterSummary id={chapter.id+'-recap'} title={summaryOnly?'Summary · '+chapter.title:lesson?'Summary · 이 단원의 핵심 필기':'Summary · 이 장의 핵심 필기'} items={points}/>}
 </article>;
}

const count=courseNotebooks.reduce((n,d)=>n+d.chapters.length,0);
const unitById=new Map(lessons.map(l=>[l.id,l]));
function studyText(l:ChapterLesson){
 return [l.intro,...l.objectives,...l.terms.flat(),...l.tags,...l.keyPoints,...l.mistakes,...l.readOrder,
   l.code,...l.codeNotes,l.microLab?.code,l.microLab?.output,l.verification,...l.walkthrough,
   ...[...l.additionalSections,...l.corrections].flatMap(s=>[s.heading,...s.body]),
   l.check.question,l.check.answer,...l.selfChecks.flatMap(s=>[s.question,s.answer,s.explanation])].join(' ');
}
function sectionText(s:NoteSection,l?:ChapterLesson){
 const source=s.lessonIndex===undefined?undefined:l?.sections[s.lessonIndex];
 return source&&!source.pairs?[...source.body,source.anchor?codeExamples[source.anchor]?.code:''].join('\n'):'';
}
function Legend({teacher=true}:{teacher?:boolean}){
 return <div className="note-legend">
  {teacher&&<span><TeacherBadge/> 수업 필기본의 실제 형광펜</span>}
  <span><FocusBadge/> 개념 구분과 풀이에 중요한 복습 포인트</span>
 </div>;
}
function NotebookIndex(){
 const {profile}=useStudy();
 const [query,setQuery]=useState('');
 const q=query.trim().toLowerCase();
 const visible=courseNotebooks.filter((d,i)=>!q||[d.title,topics[i].subtitle,...d.chapters.flatMap(c=>[c.title,studyText(unitById.get(c.id)!),
   ...c.points.map(p=>p.term+' '+p.meaning)]),...d.sections.flatMap(s=>[s.title,...s.blocks.map(blockText)]),
   ...lessons.filter(l=>l.chapter===d.id).flatMap(l=>l.sections.flatMap(s=>s.body))].join(' ').toLowerCase().includes(q));
 return <>
  <Legend/>
  <div className="notebook-index-tools">
    <label className="notebook-search chapter-search"><Search size={17}/><input aria-label="단원 검색" placeholder="단원 검색 · 예시 HDFS, 전처리, Combiner" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    <Link className="button" to={'/lessons?view=all'+(q?'&q='+encodeURIComponent(q):'')}>{q?'본문 검색':'모든 필기'}</Link>
    <Link className="button primary" to="/lessons?view=summary">모든 장 Summary<ArrowRight size={17}/></Link>
  </div>
  <div className="notebook-card-grid chapter-cards">{visible.map(d=>{
    const i=courseNotebooks.indexOf(d);
    const done=d.chapters.filter(c=>profile.progress.some(p=>p.lessonId===c.id&&p.completed)).length;
    return <article className="panel notebook-card chapter-card" key={d.id}>
     <span className="eyebrow">CHAPTER {i+1} · {d.id}　{done}/{d.chapters.length}단원 완료</span>
     <h2><Link to={'/lessons/chapter/'+d.id}>{topics[i].title}</Link></h2>
     <p>{topics[i].subtitle}</p>
     <ul>{d.chapters.map(c=><li key={c.id}><Link to={'/lessons/'+c.id}>{c.title}</Link></li>)}</ul>
     <div className="actions"><Link className="button primary" to={'/lessons/chapter/'+d.id}><BookOpen size={16}/>전체 필기</Link><Link className="button" to={'/lessons/chapter/'+d.id+'?view=summary'}>Summary</Link></div>
    </article>;
  })}</div>
  {!visible.length&&<p className="empty">검색한 내용이 없습니다.</p>}
 </>;
}
function jump(id:string){
 const el=document.getElementById(id);
 for(let parent=el;parent;parent=parent.parentElement)if(parent instanceof HTMLDetailsElement)parent.open=true;
 el?.scrollIntoView({block:'start'});
}
export default function Notebook(){
 const {profile,session,run}=useStudy();
 const [params,setParams]=useSearchParams();
 const path=useLocation().pathname.split('/');
 const legacy=path[1]==='lessons'&&path[2]&&path[2]!=='chapter'?path[2]:undefined;
 const documentId=path[1]==='notebook'?path[2]:legacy?chapterUnit(legacy)?.chapter??legacy:path[3]??params.get('topic');
 const lessonId=Object.keys(courseLessonDocument).find(id=>courseLessonDocument[id]===documentId);
 const done=profile.progress.some(p=>p.lessonId===lessonId&&p.completed);
 const original=notebookDocuments.find(d=>d.id===documentId);
 const book=courseNotebooks.find(d=>d.id===documentId);
 const document=book??original;
 const summaryOnly=params.get('view')==='summary',teacherOnly=params.get('highlight')==='1',focusOnly=!original?params.get('highlight')==='focus':false;
 const filtered=teacherOnly||focusOnly;
 const [query,setQuery]=useState(params.get('q')??'');
 const urlQuery=params.get('q')??'';
 useEffect(()=>{setQuery(urlQuery);},[urlQuery]);
 const [message,setMessage]=useState('');
 const target=legacy??params.get('chapter')??params.get('at');
 useEffect(()=>{
   if(book&&!summaryOnly&&!filtered&&!urlQuery){
     const unit=book.chapters.find(c=>c.id===target||c.sectionIds.includes(target??'')||unitById.get(c.id)?.sections.some(s=>s.anchor&&s.anchor===target));
     void run(readLesson(session.userId,legacy??unit?.id??book.chapters[0].id));
   }
   if(target&&!filtered&&!urlQuery){
     const frame=requestAnimationFrame(()=>jump(target));
     return()=>cancelAnimationFrame(frame);
   }
 },[book,target,session.userId,summaryOnly,filtered,urlQuery]);
 const [tocOpen,setTocOpen]=useState(()=>window.matchMedia('(min-width: 1150px)').matches);
 useEffect(()=>{setMessage('');},[documentId,summaryOnly,query,teacherOnly,focusOnly]);
 const change=(name:string,value:string)=>{
   const next=new URLSearchParams(params);
   if(value)next.set(name,value);else next.delete(name);
   next.delete('chapter');next.delete('at');
   setParams(next,{replace:true});
 };
 const root=book?'/lessons/chapter/'+book.id:original?'/notebook/'+original.id:'/lessons';
 const visibleDocs=document?[document]:courseNotebooks;
 const isIndex=!document&&!summaryOnly&&params.get('view')!=='all';
 const content=useMemo(()=>isIndex?[]:visibleDocs.flatMap(d=>d.chapters.map(chapter=>{
   const lesson=unitById.get(chapter.id);
   const q=query.trim().toLocaleLowerCase('ko');
   const matches=(text:string)=>text.toLocaleLowerCase('ko').includes(q);
   const all=!q||matches(d.title+" "+chapter.title);
   const extras=!filtered&&!!lesson&&(all||matches(studyText(lesson)));
   const points=chapter.points.filter(p=>(!teacherOnly||p.highlightIds.length)&&(!focusOnly||p.recommended)&&(all||matches(p.term+' '+p.meaning)));
   const sections=summaryOnly?[]:d.sections.filter(s=>chapter.sectionIds.includes(s.id)).map(s=>{
     const hit=all||matches(s.title);
     const blocks=s.blocks.filter(b=>!focusOnly||b.recommended).map(b=>filterBlock(b,hit?'':query,teacherOnly)).filter((b):b is NoteBlock=>b!==null);
     return {...s,blocks,detail:!filtered&&s.lessonIndex!==undefined&&(hit||matches(sectionText(s,lesson)))};
   }).filter(s=>s.blocks.length||s.detail);
   return {document:d,chapter,points,sections,lesson,extras};
 })).filter(c=>summaryOnly?c.points.length:c.points.length||c.sections.length||c.extras),[documentId,summaryOnly,query,teacherOnly,focusOnly,isIndex]);
 const copy=async()=>{
   const text=['빅데이터 장별 핵심노트',original?.filename??document?.title??'전 범위 A~L',teacherOnly?'교수님 강조 부분만':focusOnly?'추천 핵심만':'전체 학습 내용',...content.map(c=>summaryOnly?summaryText(c.chapter.title,c.points):[c.chapter.title,
     ...(c.extras&&c.lesson?[c.lesson.intro,...c.lesson.objectives]:[]),
     ...c.sections.map(s=>[s.title,...s.blocks.map(blockText),filtered?'':sectionText(s,c.lesson)].filter(Boolean).join('\n\n')),
     ...(c.extras&&c.lesson?[...c.lesson.corrections.flatMap(s=>[s.heading,...s.body]),...c.lesson.additionalSections.flatMap(s=>[s.heading,...s.body]),...c.lesson.terms.map(t=>t.join(' | ')),c.lesson.code,...c.lesson.codeNotes,...c.lesson.mistakes,...c.lesson.keyPoints]:[]),
     c.points.length?summaryText(c.chapter.title,c.points):''].filter(Boolean).join('\n\n'))].join('\n\n');
   try{await navigator.clipboard.writeText(text);setMessage('현재 보이는 필기 내용을 복사했습니다.');}catch{setMessage('복사가 지원되지 않습니다. 필요한 문장을 선택해 복사해 주세요.');}
 };
 const complete=book?.chapters.every(c=>profile.progress.some(p=>p.lessonId===c.id&&p.completed));
 if(documentId&&!document)return <section className="panel empty"><h1>이 필기노트를 찾을 수 없습니다.</h1><Link to="/lessons">전체 필기노트 보기</Link></section>;
 const title=document?document.title+(summaryOnly?' · Summary':' · 필기노트'):summaryOnly?'모든 장 Summary':isIndex?'장별 핵심노트':'전 범위 필기';
 const canHighlight=visibleDocs.some(d=>d.chapters.some(c=>c.points.some(p=>p.highlightIds.length))||d.sections.some(s=>s.blocks.some(b=>b.highlightIds.length||b.kind==='table'&&b.rows.some(r=>r.highlightIds.length))));
 const next=book&&courseNotebooks[courseNotebooks.indexOf(book)+1];
 const mode=(summary:boolean)=>{
  const p=new URLSearchParams(params);
  if(summary)p.set('view','summary');else if(document)p.delete('view');else p.set('view','all');
  return root+(p.size?'?'+p.toString():'');
 };
 return <div className={`notebook-page${summaryOnly?' summary-mode':''}`}>
  <div className="notebook-intro">
    {!isIndex&&<Link className="back-link" to="/lessons"><ArrowLeft size={15}/>전체 필기노트</Link>}
    <Heading eyebrow={original?"WRITE IT DOWN · 수업 필기본":"WRITE IT DOWN · 전 범위 핵심노트"} title={title} description={isIndex?`중간부터 기말까지 ${courseNotebooks.length}개 장, ${count}개 단원입니다. 단원을 선택하면 필기와 상세 설명, 예제, 자가 점검을 함께 볼 수 있습니다.`:"용어는 한 문장으로, 차이는 표로, 과정은 흐름으로 정리했습니다."}/>
  </div>
  {isIndex?<NotebookIndex/>:<>
   {profile.draft&&<div className="notice">{profile.draft.title} 풀이 중 · <Link to="/quiz">이어서 풀기</Link></div>}
   {book&&<div className="notebook-jumps"><Link to={'/practice?chapter='+book.id}>이 장 문제 연습 →</Link></div>}
   {original&&lessonId?<div className="actions notebook-jumps">
    <button className={done?"button":"button primary"} onClick={()=>void run(readLesson(session.userId,lessonId,!done))}>{done?"이 PDF 읽기 완료 해제":"이 PDF 읽기 완료"}</button>
    <Link className="button" to="/figures">원본 차트 읽는 법</Link>
   </div>:<nav className="notebook-book-tabs" aria-label="장별 필기 선택">
    {courseNotebooks.map(d=><Link key={d.id} className={`button${d===book?' primary':''}`} title={d.title} aria-label={d.title} to={`/lessons/chapter/${d.id}${summaryOnly?'?view=summary':''}`} aria-current={d===book?'page':undefined}>{d.id}</Link>)}
   </nav>}
   {!original&&<Legend teacher={canHighlight}/>}
   <div className="notebook-toolbar">
    <div className="notebook-mode" aria-label="필기 보기 방식">
      <Link className={`button${!summaryOnly?' primary':''}`} to={mode(false)}>전체 필기</Link>
      <Link className={`button${summaryOnly?' primary':''}`} to={mode(true)}>Summary만</Link>
    </div>
    <label className="notebook-search"><Search size={17}/><input aria-label="필기 내용 검색" placeholder="용어·코드·설명 검색" value={query} onChange={e=>{setQuery(e.target.value);change('q',e.target.value);}}/></label>
    {!original&&<label className="checkbox-label notebook-highlight-toggle"><input type="checkbox" checked={focusOnly} onChange={e=>change('highlight',e.target.checked?'focus':'')}/>추천 핵심만</label>}
    {(canHighlight||teacherOnly)&&<label className="checkbox-label notebook-highlight-toggle"><input type="checkbox" checked={teacherOnly} onChange={e=>{change('highlight',e.target.checked?'1':'');}}/>교수님 강조만</label>}
    <div className="notebook-output-actions"><button onClick={()=>void copy()} disabled={!content.length}><Copy size={15}/>필기 복사</button><button onClick={()=>window.print()}><Printer size={15}/>인쇄</button></div>
   </div>
   <div role="status" aria-live="polite" className="notebook-feedback">{message||`${content.length}개 ${original?'장':'단원'} 표시 · ${teacherOnly?'교수님 강조 보기':focusOnly?'추천 핵심 보기':summaryOnly?'핵심 요약':'전체 필기'}`}</div>
   <div className="notebook-layout">
    <div className="notebook-paper">{content.length?content.map(c=><ChapterView key={c.chapter.id} unit={c} summaryOnly={summaryOnly} query={query} teacherOnly={teacherOnly} focusOnly={focusOnly}/>):<div className="empty"><h2>조건에 맞는 필기가 없습니다.</h2><button onClick={()=>setParams(summaryOnly?{view:'summary'}:document?{}:{view:'all'},{replace:true})}>검색·강조 조건 초기화</button></div>}</div>
    <aside className="panel notebook-toc" aria-label="필기노트 목차">
     <button className="notebook-toc-toggle" aria-expanded={tocOpen} aria-controls="notebook-toc-list" onClick={()=>setTocOpen(!tocOpen)}><List size={17}/>이 노트의 목차<span>{tocOpen?'접기':'펼치기'}</span></button>
     <nav id="notebook-toc-list" hidden={!tocOpen}>
      {content.map(c=><div className="note-toc-unit" key={c.chapter.id}><button onClick={()=>window.document.getElementById(c.chapter.id)?.scrollIntoView({behavior:'smooth',block:'start'})}>{!document&&<small>{c.document.title}</small>}{c.chapter.title}</button>
       {book&&!summaryOnly&&!filtered&&!query&&<details><summary>세부 목차</summary>
        {c.sections.map(s=><button key={s.id} onClick={()=>jump(s.lessonIndex!==undefined?c.lesson?.sections[s.lessonIndex].anchor??s.id:s.id)}>{s.title}</button>)}
        <button onClick={()=>jump(c.chapter.id+'-additional')}>해설·코드·도식</button>
        <button onClick={()=>jump(c.chapter.id+'-self-checks')}>자가 점검</button>
        <button onClick={()=>jump(c.chapter.id+'-recap')}>Summary</button>
       </details>}
      </div>)}
      <Link to="/lessons?view=summary">모든 장 Summary →</Link>
      {book&&!summaryOnly&&!filtered&&!query&&<button onClick={()=>jump('chapter-finish')}>장 전체 읽기 완료로 이동</button>}
      {original&&<Link to={'/handouts/'+original.id}>이 PDF 원본 보기 →</Link>}
     </nav>
    </aside>
   </div>
   {book&&!summaryOnly&&!filtered&&!query&&<div className="actions notebook-jumps" id="chapter-finish">
     <button className="primary" onClick={()=>void run(readChapter(session.userId,book.id,!complete))}>{complete?'장 전체 읽기 완료 해제':'장 전체 읽기 완료'}</button>
     <button onClick={()=>window.scrollTo(0,0)}>맨 위로</button>
   </div>}
   {next&&<div className="actions notebook-jumps"><Link className="button primary" to={'/lessons/chapter/'+next.id+(summaryOnly?'?view=summary':'')}>다음 장 · {next.title}<ArrowRight size={16}/></Link></div>}
   <p className="notebook-scope-note">{original?original.filename+'의 실제 PDF 쪽수로 연결합니다.':'추천 핵심은 학습을 위해 선정한 복습 포인트입니다.'} {canHighlight&&'교수님 강조는 실제 형광펜 표시를 뜻하며 출제를 보장하지 않습니다.'}</p>
  </>}
 </div>;
}
