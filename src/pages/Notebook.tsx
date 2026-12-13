import {useEffect,useMemo,useState} from 'react';
import {Link,useParams,useSearchParams} from 'react-router-dom';
import {ArrowLeft,ArrowRight,BookOpen,Copy,FileText,List,Printer,Search} from 'lucide-react';
import {notebookDocuments,filterBlock,blockText,summaryText,type NoteBlock,type NoteChapter,type NotePoint,type NoteSection} from '../notebook';
import {ChapterSummary,TeacherBadge} from '../components/ChapterSummary';
import {Heading} from '../components/UI';
import {formatPages} from '../components/Materials';
import './Notebook.css';
import {SourceFigure,sourceFigures} from '../components/SourceFigure';
import {courseQuestions,courseLessonDocument} from '../content';
import {useStudy} from '../context';
import {readLesson} from '../storage';
import {courseNotebooks,type NotebookBook} from '../content/course-notebook';
const emphasizedFigures=new Set(courseQuestions.filter(q=>q.highlightIds?.length).flatMap(q=>q.figureIds??[]));

function Evidence({document,block}:{document:NotebookBook;block:NoteBlock}){
 const {pages,link}=block;
 return <Link className="notebook-evidence" to={link?.to??`/handouts/${document.id}?page=${pages[0]}`}><FileText size={13}/>{link?.label??'원본'}{pages.length?' p'+formatPages(pages):''} ↗</Link>;
}

function Block({block,document}:{block:NoteBlock;document:NotebookBook}){
 const teacher=!!block.highlightIds.length;
 if(block.kind==='note')return <div className={`note-entry${teacher?' teacher-entry':''}`} id={block.id}>
  <p className="note-definition"><strong className={teacher?'teacher-term':''}>{block.term}</strong><span aria-hidden="true">: </span>{block.meaning}{teacher&&<TeacherBadge/>}</p>
  {!!block.points.length&&<ul>{block.points.map((point,i)=><li key={i}>{point}</li>)}</ul>}
  {block.correction&&<p className="note-correction"><strong>바로잡기: </strong>{block.correction.text}{block.correction.url&&<> <a href={block.correction.url} target="_blank" rel="noopener noreferrer">확인 근거 ↗</a></>}</p>}
  <Evidence document={document} block={block}/>
 </div>;
 if(block.kind==='flow')return <figure className={`note-flow${teacher?' teacher-entry':''}`} id={block.id}>
  <figcaption><strong className={teacher?'teacher-term':''}>{block.title}</strong>{teacher&&<TeacherBadge/>}</figcaption>
  <ol>{block.steps.map((step,i)=><li key={step+i}><span className="flow-index">{String(i+1).padStart(2,'0')}</span><span>{step}</span>{i<block.steps.length-1&&<ArrowRight size={17} className="flow-arrow" aria-hidden="true"/>}</li>)}</ol>
  {block.note&&<p className="note-table-tip">{block.note}</p>}<Evidence document={document} block={block}/>
 </figure>;
 return <figure className={`note-table${teacher?' teacher-entry':''}`} id={block.id}>
  <figcaption><strong className={teacher?'teacher-term':''}>{block.title}</strong>{teacher&&<TeacherBadge/>}</figcaption>
  <div className="note-table-scroll" role="region" aria-label={block.title+' 표'} tabIndex={0}><table><thead><tr>{block.columns.map(c=><th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{block.rows.map((row,i)=><tr key={i} className={row.highlightIds.length?'teacher-row':''}>{row.cells.map((cell,j)=>j===0?<th key={j} scope="row"><span className={row.highlightIds.length?'teacher-term':''}>{cell}</span>{!!row.highlightIds.length&&<TeacherBadge/>}</th>:<td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>
  {block.note&&<p className="note-table-tip">{block.note}</p>}<Evidence document={document} block={block}/>
 </figure>;
}

type VisibleUnit={document:NotebookBook;chapter:NoteChapter;points:NotePoint[];sections:NoteSection[]};
function ChapterView({unit,summaryOnly,query,teacherOnly}:{unit:VisibleUnit;summaryOnly:boolean;query:string;teacherOnly:boolean}){
 const {document,chapter,points,sections}=unit;
 const integrated=courseNotebooks.includes(document);
 return <article className="notebook-chapter" id={chapter.id}>
  <header className="notebook-chapter-title">
    <span className="eyebrow">{document.title}</span><h2>{chapter.title}</h2>
    {integrated&&<div className="notebook-jumps">
      {summaryOnly&&<Link to={`/notebook/${document.id}?chapter=${chapter.id}`}>전체 필기</Link>}
      <Link to={`/lessons/chapter/${document.id}?at=${chapter.id}`}>이 단원 강의 ↗</Link>
    </div>}
  </header>
  {!summaryOnly&&sections.map(section=><section className="notebook-section" key={section.id} id={section.id}>
    <h3>{section.title}</h3>
    <div className="notebook-blocks">
      {section.blocks.map(block=><Block key={block.id} document={document} block={block}/>)}
      {sourceFigures.filter(f=>(section.figureId?f.id===section.figureId:f.sectionId===section.id)
        &&(!teacherOnly||emphasizedFigures.has(f.id))
        &&(!query.trim()||(f.title+' '+f.axes+' '+f.steps.join(' ')).toLocaleLowerCase('ko').includes(query.trim().toLocaleLowerCase('ko'))))
        .map(f=><SourceFigure key={f.id} id={f.id}/>)}
    </div>
  </section>)}
  {!!points.length&&<ChapterSummary id={chapter.id+'-summary'} title={summaryOnly?'Summary · '+chapter.title:integrated?'Summary · 이 단원의 핵심 필기':'Summary · 이 장의 핵심 필기'} items={points}/>}
 </article>;
}

const count=courseNotebooks.reduce((n,d)=>n+d.chapters.length,0);
function NotebookIndex(){
 return <>
  <section className="notebook-welcome panel">
    <div><span className="eyebrow">전 범위 · A~L</span><h2>{courseNotebooks.length}개 장, {count}개 단원</h2>
    <p>장별 강의와 같은 순서로 공부하세요. 단원 제목을 누르면 해당 필기로 바로 이동합니다.</p>
    <p><strong>★ 교수님 강조</strong>는 수업 필기본에서 형광펜 표시를 확인한 내용입니다.</p></div>
    <Link className="button primary" to="/notebook?view=summary">모든 장 Summary<ArrowRight size={17}/></Link>
  </section>
  <div className="notebook-card-grid">{courseNotebooks.map((d,i)=><article className="panel notebook-card" key={d.id}>
    <span className="eyebrow">CHAPTER {i+1} · {d.id}</span>
    <h2><Link to={'/notebook/'+d.id}>{d.title.replace(/^[A-L] · /,"")}</Link></h2>
    <ul>{d.chapters.map(c=><li key={c.id}><Link to={`/notebook/${d.id}?chapter=${c.id}`}>{c.title}</Link></li>)}</ul>
    <div className="actions"><Link className="button primary" to={'/notebook/'+d.id}><BookOpen size={16}/>전체 필기</Link><Link className="button" to={`/notebook/${d.id}?view=summary`}>Summary</Link></div>
  </article>)}</div>
  <p className="notebook-scope-note"><Link to="/lessons">장별 강의</Link> · <Link to="/handouts">수업 필기자료실</Link> · <Link to="/guide">시험 범위 안내</Link></p>
 </>;
}
export default function Notebook(){
 const {documentId}=useParams();
 const {profile,session,run}=useStudy();
 const lessonId=Object.keys(courseLessonDocument).find(id=>courseLessonDocument[id]===documentId);
 const done=profile.progress.some(p=>p.lessonId===lessonId&&p.completed);
 const original=notebookDocuments.find(d=>d.id===documentId);
 const book=courseNotebooks.find(d=>d.id===documentId);
 const document=book??original;
 const [params,setParams]=useSearchParams();
 const summaryOnly=params.get('view')==='summary',urlQuery=params.get('q')??'',urlTeacherOnly=params.get('highlight')==='1';
 const [query,setQuery]=useState(urlQuery),[teacherOnly,setTeacherOnly]=useState(urlTeacherOnly);
 // Keep typing/checking immediate while the router updates shareable URLs.
 // Separate effects also restore filters after back/forward navigation.
 useEffect(()=>{setQuery(urlQuery);},[urlQuery]);
 useEffect(()=>{setTeacherOnly(urlTeacherOnly);},[urlTeacherOnly]);
 const [message,setMessage]=useState('');
 const targetChapter=params.get('chapter');
 useEffect(()=>{if(!targetChapter)return;const frame=requestAnimationFrame(()=>window.document.getElementById(targetChapter)?.scrollIntoView({block:'start'}));return()=>cancelAnimationFrame(frame);},[documentId,targetChapter,summaryOnly]);
 const [tocOpen,setTocOpen]=useState(()=>window.matchMedia('(min-width: 1150px)').matches);
 useEffect(()=>{setMessage('');},[documentId,summaryOnly,query,teacherOnly]);
 const change=(name:string,value:string)=>{const next=new URLSearchParams(params);if(query)next.set('q',query);else next.delete('q');if(teacherOnly)next.set('highlight','1');else next.delete('highlight');if(value)next.set(name,value);else next.delete(name);setParams(next,{replace:true});};
 const root=document?`/notebook/${document.id}`:'/notebook';
 const visibleDocs=document?[document]:courseNotebooks;
 const content=useMemo(()=>visibleDocs.flatMap(d=>d.chapters.map(chapter=>{
   const q=query.trim().toLocaleLowerCase('ko'),chapterMatches=!!q&&(d.title+" "+chapter.title).toLocaleLowerCase('ko').includes(q);
   const points=chapter.points.filter(p=>(!teacherOnly||p.highlightIds.length)&&(!q||chapterMatches||(p.term+' '+p.meaning).toLocaleLowerCase('ko').includes(q)));
   const sections=d.sections.filter(s=>chapter.sectionIds.includes(s.id)).map(s=>({...s,blocks:s.blocks.map(b=>filterBlock(b,chapterMatches||s.title.toLocaleLowerCase('ko').includes(q)?'':query,teacherOnly)).filter((b):b is NoteBlock=>b!==null)})).filter(s=>s.blocks.length);
   return {document:d,chapter,points,sections};
 })).filter(c=>summaryOnly?c.points.length:c.points.length||c.sections.length),[documentId,summaryOnly,query,teacherOnly]);
 const copy=async()=>{
   const text=['빅데이터 필기용 핵심노트',original?.filename??document?.title??'전 범위 A~L',teacherOnly?'교수님 강조 부분만':'전체 학습 내용',...content.map(c=>summaryOnly?summaryText(c.chapter.title,c.points):[c.chapter.title,...c.sections.map(s=>s.title+'\n'+s.blocks.map(blockText).join('\n\n')),c.points.length?summaryText(c.chapter.title,c.points):''].join('\n\n'))].join('\n\n');
   try{await navigator.clipboard.writeText(text);setMessage('현재 보이는 필기 내용을 복사했습니다.');}catch{setMessage('복사가 지원되지 않습니다. 필요한 문장을 선택해 복사해 주세요.');}
 };
 if(documentId&&!document)return <section className="panel empty"><h1>이 필기노트를 찾을 수 없습니다.</h1><Link to="/notebook">전체 필기노트 보기</Link></section>;
 const isIndex=!document&&!summaryOnly&&params.get('view')!=='all';
 const title=document?document.title+(summaryOnly?' · Summary':' · 필기노트'):summaryOnly?'모든 장 Summary':isIndex?'필기할 문장만, 또렷하게.':'전 범위 필기';
 const canHighlight=visibleDocs.some(d=>d.chapters.some(c=>c.points.some(p=>p.highlightIds.length))||d.sections.some(s=>s.blocks.some(b=>b.highlightIds.length||b.kind==='table'&&b.rows.some(r=>r.highlightIds.length))));
 const next=book&&courseNotebooks[courseNotebooks.indexOf(book)+1];
 const mode=(summary:boolean)=>{
  const p=new URLSearchParams(params);
  if(summary)p.set('view','summary');else if(document)p.delete('view');else p.set('view','all');
  return root+(p.size?'?'+p.toString():'');
 };
 return <div className={`notebook-page${summaryOnly?' summary-mode':''}`}>
  <div className="notebook-intro">
    {!isIndex&&<Link className="back-link" to="/notebook"><ArrowLeft size={15}/>전체 필기노트</Link>}
    <Heading eyebrow={original?"WRITE IT DOWN · 수업 필기본":"WRITE IT DOWN · 전 범위 핵심노트"} title={title} description="용어는 한 문장으로, 차이는 표로, 과정은 흐름으로 정리했습니다."/>
  </div>
  {isIndex?<><div className="actions notebook-jumps"><Link className="button" to="/notebook?view=all"><Search size={16}/>전 범위 필기 검색</Link></div><NotebookIndex/></>:<>
   {original&&lessonId?<div className="actions notebook-jumps">
    <button className={done?"button":"button primary"} onClick={()=>void run(readLesson(session.userId,lessonId,!done))}>{done?"이 PDF 읽기 완료 해제":"이 PDF 읽기 완료"}</button>
    <Link className="button" to="/figures">원본 차트 읽는 법</Link>
   </div>:<nav className="notebook-book-tabs" aria-label="장별 필기 선택">
    {courseNotebooks.map(d=><Link key={d.id} className={`button${d===book?' primary':''}`} title={d.title} aria-label={d.title} to={`/notebook/${d.id}${summaryOnly?'?view=summary':''}`} aria-current={d===book?'page':undefined}>{d.id}</Link>)}
   </nav>}
   <div className="notebook-toolbar">
    <div className="notebook-mode" aria-label="필기 보기 방식">
      <Link className={`button${!summaryOnly?' primary':''}`} to={mode(false)}>전체 필기</Link>
      <Link className={`button${summaryOnly?' primary':''}`} to={mode(true)}>Summary만</Link>
    </div>
    <label className="notebook-search"><Search size={17}/><input aria-label="필기 내용 검색" placeholder="용어·코드·설명 검색" value={query} onChange={e=>{setQuery(e.target.value);change('q',e.target.value);}}/></label>
    {(canHighlight||teacherOnly)&&<label className="checkbox-label notebook-highlight-toggle"><input type="checkbox" checked={teacherOnly} onChange={e=>{setTeacherOnly(e.target.checked);change('highlight',e.target.checked?'1':'');}}/>교수님 강조만</label>}
    <div className="notebook-output-actions"><button onClick={()=>void copy()} disabled={!content.length}><Copy size={15}/>필기 복사</button><button onClick={()=>window.print()}><Printer size={15}/>인쇄</button></div>
   </div>
   <div role="status" aria-live="polite" className="notebook-feedback">{message||`${content.length}개 ${original?'장':'단원'} 표시 · ${teacherOnly?'교수님 강조 보기':summaryOnly?'핵심 요약':'전체 필기'}`}</div>
   <div className="notebook-layout">
    <div className="notebook-paper">{content.length?content.map(c=><ChapterView key={c.chapter.id} unit={c} summaryOnly={summaryOnly} query={query} teacherOnly={teacherOnly}/>):<div className="empty"><h2>조건에 맞는 필기가 없습니다.</h2><button onClick={()=>setParams(summaryOnly?{view:'summary'}:document?{}:{view:'all'},{replace:true})}>검색·강조 조건 초기화</button></div>}</div>
    <aside className="panel notebook-toc" aria-label="필기노트 목차">
     <button className="notebook-toc-toggle" aria-expanded={tocOpen} aria-controls="notebook-toc-list" onClick={()=>setTocOpen(!tocOpen)}><List size={17}/>이 노트의 목차<span>{tocOpen?'접기':'펼치기'}</span></button>
     <nav id="notebook-toc-list" hidden={!tocOpen}>
      {content.map(c=><button key={c.chapter.id} onClick={()=>window.document.getElementById(c.chapter.id)?.scrollIntoView({behavior:'smooth',block:'start'})}>{!document&&<small>{c.document.title}</small>}{c.chapter.title}</button>)}
      <Link to="/notebook?view=summary">모든 장 Summary →</Link>
      <Link to={book?'/lessons/chapter/'+book.id:'/lessons'}>{book?'이 장 강의':'장별 강의'} →</Link>
      {original&&<Link to={'/handouts/'+original.id}>이 PDF 원본 보기 →</Link>}
     </nav>
    </aside>
   </div>
   {next&&<div className="actions notebook-jumps"><Link className="button primary" to={'/notebook/'+next.id+(summaryOnly?'?view=summary':'')}>다음 장 · {next.title}<ArrowRight size={16}/></Link></div>}
   <p className="notebook-scope-note">{original?original.filename+'의 실제 PDF 쪽수로 연결합니다.':'교재와 웹·노션 자료의 출처 링크는 해당 단원의 강의 설명으로 이어집니다.'} {canHighlight&&'교수님 강조는 실제 형광펜 표시를 뜻하며 출제를 보장하지 않습니다.'}</p>
  </>}
 </div>;
}
