import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Check, ChevronUp, TriangleAlert } from "lucide-react";
import { caseMap } from "../content";
import { chapterLessons as lessons, chapters as topics, chapterUnit, textbookRoutes, type ChapterLesson } from "../content/chapters";
import { ChapterSection, GuidedExample, TextbookLinks } from "../components/ChapterStudy";
import type { Lesson } from "../types";
import { useStudy } from "../context";
import { readChapter, readLesson } from "../storage";
import { Heading, BookmarkButton } from "../components/UI";
import { Code, Sources, SourceLine } from "../components/Materials";
import { LessonPrimer, WorkedExamples, LessonLab, LessonSelfChecks, LessonSummary } from "../components/LessonStudy";

function jump(id: string) {
  const target=document.getElementById(id);
  const additional=target?.closest('details');
  if(additional)additional.open=true;
  target?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}

function QuickCheck({ lesson }: { lesson: Lesson }) {
  const [open,setOpen] = useState(false);
  return <section id={`${lesson.id}-check`} className="lesson-check"><span className="eyebrow">QUICK CHECK</span><h3>잠깐 확인</h3><p>{lesson.check.question}</p><button aria-expanded={open} aria-controls={`${lesson.id}-answer`} onClick={()=>setOpen(!open)}>{open?'답 접기':'답 확인'}</button>{open&&<p id={`${lesson.id}-answer`} className="explanation">{lesson.check.answer}</p>}</section>;
}

function Practice({ lesson }: { lesson: Lesson }) {
  const [open,setOpen] = useState(false);
  return <details className="chapter-practice" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary>{lesson.title} · 가상 사례 {lesson.caseIds.length}개와 풀이</summary>
    {open&&<><WorkedExamples lesson={lesson}/><div className="actions">{lesson.caseIds.map(cid=><Link className="button" key={cid} to={`/reading?case=${cid}`}>{cid} · {caseMap[cid].title} · 자료 읽기</Link>)}</div></>}
  </details>;
}

function Unit({ lesson:l,number }: { lesson: ChapterLesson; number:number }) {
  const { profile,session,run }=useStudy();
  const done=profile.progress.some(p=>p.lessonId===l.id&&p.completed);
  return <div className="chapter-unit" id={l.id} data-lesson-id={l.id}>
    <header className="chapter-unit-heading"><span className="eyebrow">{l.chapter}{number} · 장 안의 단원</span><h2>{l.title}</h2><BookmarkButton targetId={l.id} kind="lesson"/></header>
    <LessonPrimer lesson={l}/>
    <section id={`${l.id}-goals`}><h3>학습목표 · 사이트 정리</h3><ul>{l.objectives.map(g=><li key={g}>{g}</li>)}</ul></section>
    {l.sections.map((s,i)=><ChapterSection section={s} index={i} lessonId={l.id} key={s.heading}/>)}
    <TextbookLinks unit={l.id}/>
    {l.corrections.length>0&&<section id={`${l.id}-corrections`} className="lesson-corrections"><span className="content-label">추가 해설·정정</span><h3>원자료와 구분해서 읽기</h3>{l.corrections.map(c=><div className="source-correction" key={c.heading}><h4>{c.heading}</h4><SourceLine source={c.source}/>{c.body.map((p,i)=><p key={i}>{p}</p>)}{c.links.length>0&&<ul className="correction-links">{c.links.map(link=><li key={link.url}><a href={link.url} target="_blank" rel="noreferrer">{link.title} ↗</a></li>)}</ul>}</div>)}</section>}
    <details id={`${l.id}-additional`} className="lesson-additional">
    <summary>추가 해설·코드·도식 펼치기</summary>
    <p className="muted">이 아래는 이해를 돕기 위해 사이트에서 작성한 설명과 재구성한 코드·도식입니다. 원문 인용·원본 코드 전체·실제 분석 결과와 구분해 읽으세요.</p>
    {l.additionalSections.map((s,i)=><section className="lesson-extra-section" id={`${l.id}-additional-${i}`} key={s.heading}><span className="content-label">추가 해설</span><h3>{s.heading}</h3>{s.body.map((p,j)=><p key={j}>{p}</p>)}</section>)}
    <section id={`${l.id}-terms`} className="lesson-terms"><h3>추가 정리 · 용어와 비교</h3><div className="table-scroll"><table><caption className="sr-only">{l.title} 용어 비교</caption><thead><tr><th scope="col">용어</th><th scope="col">뜻</th><th scope="col">읽을 때 기준</th></tr></thead><tbody>{l.terms.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div></section>
    <LessonLab lesson={l}/>
    <section id={`${l.id}-code`}><h3>{l.codeKind==='diagram'?'재구성한 개념 도식':'추가 해설 · 재구성한 코드'}</h3><Code code={l.code} notes={l.codeNotes} label="사이트 작성 · 추가 학습 자료"/></section>
    <section id={`${l.id}-read`}><h3>읽는 순서</h3><ol>{l.readOrder.map(r=><li key={r}>{r}</li>)}</ol></section>
    <section id={`${l.id}-mistakes`}><h3>자주 하는 실수 · 시험 포인트</h3><ul className="mistakes">{l.mistakes.map(m=><li key={m}><TriangleAlert size={16}/>{m}</li>)}</ul>{l.verification&&<div className="notice">{l.verification}</div>}</section>
    </details>
    <QuickCheck lesson={l}/><LessonSelfChecks lesson={l}/><LessonSummary lesson={l}/>
    {!!l.sources.length&&<Sources refs={l.sources} supplements={l.supplements}/>}
    {l.chapter!==l.topic&&<Link className="button" to={l.id.startsWith("W")?`/handouts/web-week-${l.id.slice(1)}`:`/handouts/late-notion/${l.id}`}>관련 수업 필기 보기 →</Link>}
    <div className="chapter-unit-progress"><Link className="button" to={`/notebook/${l.chapter}?chapter=${l.id}`}>이 단원 핵심노트</Link><button onClick={()=>void run(readLesson(session.userId,l.id,!done))}><Check size={15}/>{done?'이 단원 읽기 완료 해제':'이 단원 읽기 완료'}</button></div>
  </div>;
}

export function Classroom() {
  const location=useLocation(), token=location.pathname.split('/')[2];
  const legacy=chapterUnit(token);
  const topicId=legacy?.chapter??(token==='chapter'?location.pathname.split('/')[3]:new URLSearchParams(location.search).get('topic'));
  const topic=topics.find(t=>t.id===topicId), chapterLessons=lessons.filter(l=>l.chapter===topicId);
  const { profile,session,run }=useStudy();
  const [query,setQuery]=useState('');
  useEffect(()=>{
    if(!topic)return;
    const target=legacy?token:new URLSearchParams(location.search).get('at');
    const selected = chapterLessons.find(l=>l.id===target || l.sections.some(s=>s.anchor===target));
    void run(readLesson(session.userId,legacy ? token : selected?.id ?? chapterLessons[0].id));
    if(target){const frame=requestAnimationFrame(()=>{const element=document.getElementById(target);const details=element?.closest('details');if(details)details.open=true;element?.scrollIntoView({block:'start'});});return()=>cancelAnimationFrame(frame);}
  },[location.pathname,location.search,session.userId]);
  if(token&&!topic)return <div className="empty"><h1>강의를 찾을 수 없습니다.</h1><Link to="/lessons">강의실로</Link></div>;
  if(!topic){
    const visible=topics.filter(t=>lessons.filter(l=>l.chapter===t.id).some(l=>`${t.title} ${t.subtitle} ${l.title} ${l.intro} ${l.tags.join(' ')} ${[...l.sections,...l.additionalSections,...l.corrections].map(s=>s.heading+' '+s.body.join(' ')).join(' ')}`.toLowerCase().includes(query.toLowerCase())));
    return <><Heading eyebrow="CLASSROOM" title="장별 강의실" description="중간·기말 전 범위 12개 장, 41개 단원입니다. 교재와 웹 교안, 노션 자료에서 같은 주제를 모았습니다. 단원 제목을 선택하면 본문으로 바로 이동합니다."/>
      <label className="chapter-search">강의 내용 검색<input placeholder="예: HDFS, 전처리, Combiner, K-Means" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <div className="chapter-cards">{visible.map(t=>{
        const ls=lessons.filter(l=>l.chapter===t.id),done=ls.filter(l=>profile.progress.some(p=>p.lessonId===l.id&&p.completed)).length;
        return <article className="panel chapter-card" key={t.id}><span className="eyebrow">CHAPTER {topics.indexOf(t)+1} · {t.id}</span><h2><Link to={`/lessons/chapter/${t.id}`}>{t.title}</Link></h2><p>{t.subtitle}</p><ul>{ls.map(l=><li key={l.id}><Link to={`/lessons/${l.id}`}>{l.title}</Link></li>)}</ul><p className="muted">{done===ls.length?'✓ 읽기 완료':done?`${done}/${ls.length}단원 읽기 완료`:'장 전체를 한 페이지에서 학습'}</p><Link className="button primary" to={`/lessons/chapter/${t.id}`}>{topics.indexOf(t)+1}장 전체 읽기<ArrowRight size={16}/></Link></article>;
      })}</div>{!visible.length&&<p className="empty">검색한 내용이 없습니다.</p>}
    </>;
  }
  const chapterNumber=topics.indexOf(topic)+1;
  const done=chapterLessons.every(l=>profile.progress.some(p=>p.lessonId===l.id&&p.completed));
  const toc=<>{chapterLessons.map(l=><div className="chapter-toc-group" key={l.id}><button onClick={()=>jump(l.id)}>{l.title}</button>{l.sections.map((s,i)=><button key={s.heading} className="chapter-toc-detail" onClick={()=>jump(s.anchor ?? `${l.id}-section-${i}`)}>{s.heading}</button>)}{textbookRoutes.filter(r=>r.home===l.id).map(r=><button key={r.book.id} className="chapter-toc-detail" onClick={()=>jump(r.book.id)}>교재 {r.book.title.split(" · ")[0]} 연결·핵심 필기</button>)}{l.corrections.length>0&&<button className="chapter-toc-detail" onClick={()=>jump(`${l.id}-corrections`)}>추가 해설·정정</button>}<button className="chapter-toc-detail" onClick={()=>jump(`${l.id}-additional`)}>추가 해설·코드·도식</button><button className="chapter-toc-detail" onClick={()=>jump(`${l.id}-self-checks`)}>자가 점검</button></div>)}<button onClick={()=>jump('chapter-practice')}>예제·풀이</button><button onClick={()=>jump('chapter-finish')}>진도·읽기 완료로 이동</button></>;
  return <><div id="chapter-top" className="lesson-top"><Link to="/lessons">← 장별 강의실</Link><Link to={`/notebook/${topic.id}`}>이 장 핵심노트</Link><Link to={`/practice?chapter=${topic.id}`}>이 장 문제 연습 →</Link></div>
    {profile.draft&&<div className="notice">{profile.draft.title} 풀이 중 · <Link to="/quiz">이어서 풀기</Link></div>}
    <Heading eyebrow={`CHAPTER ${chapterNumber} · ${topic.id}`} title={`${chapterNumber}장 · ${topic.title}`} description="이 페이지에서 장 전체를 읽을 수 있습니다. 목차에서 원하는 내용으로 이동하고, 본문과 코드·자가 점검을 이어서 확인하세요."/>
    <div className="source-legend panel"><strong>원자료와 함께 보는 기준</strong><p>본문마다 원자료의 쪽수 또는 웹 교안의 절을 표시했습니다. 같은 주제에서 다른 자료의 예시를 함께 비교할 수 있습니다.</p><div className="source-legend-items"><span className="content-label">원자료 기반 설명</span><span className="content-label correction-label">추가 해설·정정</span><span className="content-label synthetic-label">학습용 가상 자료</span></div><p className="muted">원자료에 소개된 기업·수치·제품은 자료의 시점과 조건에 따른 예입니다. 사이트의 가상 사례·예상문제·재구성 코드는 별도로 표시합니다.</p></div>
    <div className="lesson-layout chapter-layout"><article className="lesson-article chapter-article panel" key={topic.id}>
      <details className="mobile-lesson-toc"><summary>이 장의 목차 · 바로가기</summary><nav aria-label="장 목차">{toc}</nav></details>
      {chapterLessons.map((l,i)=><Unit key={l.id} lesson={l} number={i+1}/>)}
      <section id="chapter-practice"><span className="eyebrow">WORKED EXAMPLES</span><h2>예제·풀이로 적용 연습</h2><p>먼저 표의 단위와 입력 조건을 읽고, 예상한 결과를 풀이와 비교해 보세요.</p>{chapterLessons.map(l=>l.workedExamples.length?<Practice key={l.id} lesson={l}/>:<GuidedExample key={l.id} lesson={l}/>)}</section>
      <div className="actions" id="chapter-finish"><button className="primary" onClick={()=>void run(readChapter(session.userId,topic.id,!done))}><Check size={17}/>{done?'장 전체 읽기 완료 해제':'장 전체 읽기 완료'}</button>{topics[chapterNumber]&&<Link className="button" to={`/lessons/chapter/${topics[chapterNumber].id}`}>다음 장 읽기<ArrowRight size={16}/></Link>}<button onClick={()=>jump('chapter-top')}><ChevronUp size={16}/>맨 위로</button></div>
    </article><aside className="lesson-toc chapter-toc panel"><h2>이 장의 목차</h2><nav aria-label="장 목차">{toc}</nav></aside></div>
  </>;
}
