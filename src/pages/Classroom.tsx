import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, TriangleAlert } from "lucide-react";
import { caseMap } from "../content";
import { type ChapterLesson } from "../content/chapters";
import { GuidedExample, TextbookLinks } from "../components/ChapterStudy";
import type { Lesson } from "../types";
import { useStudy } from "../context";
import { readLesson } from "../storage";
import { Code, Sources, SourceLine } from "../components/Materials";
import { LessonPrimer, WorkedExamples, LessonLab, LessonSelfChecks, LessonSummary } from "../components/LessonStudy";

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

export function UnitStart({lesson:l}:{lesson:ChapterLesson}){
  return <>
    <LessonPrimer lesson={l}/>
    <section id={l.id+"-goals"} className="note-entry"><strong>학습목표</strong><ul>{l.objectives.map(g=><li key={g}>{g}</li>)}</ul></section>
  </>;
}

export function UnitEnd({lesson:l,searching}:{lesson:ChapterLesson;searching:boolean}){
  const {profile,session,run}=useStudy();
  const done=profile.progress.some(p=>p.lessonId===l.id&&p.completed);
  return <>
    <TextbookLinks unit={l.id}/>
    {l.corrections.length>0&&<section id={`${l.id}-corrections`} className="lesson-corrections"><span className="content-label">추가 해설·정정</span><h3>원자료와 구분해서 읽기</h3>{l.corrections.map(c=><div className="source-correction" key={c.heading}><h4>{c.heading}</h4><SourceLine source={c.source}/>{c.body.map((p,i)=><p key={i}>{p}</p>)}{c.links.length>0&&<ul className="correction-links">{c.links.map(link=><li key={link.url}><a href={link.url} target="_blank" rel="noreferrer">{link.title} ↗</a></li>)}</ul>}</div>)}</section>}
    <details id={`${l.id}-additional`} className="lesson-additional" open={searching||undefined}>
    <summary>추가 해설·코드·도식 펼치기</summary>
    <p className="muted">이 아래는 이해를 돕기 위해 사이트에서 작성한 설명과 재구성한 코드·도식입니다. 원문 인용·원본 코드 전체·실제 분석 결과와 구분해 읽으세요.</p>
    {l.additionalSections.map((s,i)=><section className="lesson-extra-section note-entry" id={`${l.id}-additional-${i}`} key={s.heading}><span className="content-label">추가 해설</span><h3>{s.heading}</h3><ul>{s.body.map((p,j)=><li key={j}>{p}</li>)}</ul></section>)}
    <section id={`${l.id}-terms`} className="lesson-terms note-table"><h3>추가 정리 · 용어와 비교</h3><div className="table-scroll note-table-scroll"><table><caption className="sr-only">{l.title} 용어 비교</caption><thead><tr><th scope="col">용어</th><th scope="col">뜻</th><th scope="col">읽을 때 기준</th></tr></thead><tbody>{l.terms.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div></section>
    <LessonLab lesson={l}/>
    <section id={`${l.id}-code`}><h3>{l.codeKind==='diagram'?'재구성한 개념 도식':'추가 해설 · 재구성한 코드'}</h3><Code code={l.code} notes={l.codeNotes} label="사이트 작성 · 추가 학습 자료"/></section>
    {l.chapter===l.topic&&<section id={`${l.id}-read`}><h3>읽는 순서</h3><ol>{l.readOrder.map(r=><li key={r}>{r}</li>)}</ol></section>}
    <section id={`${l.id}-mistakes`}><h3>자주 하는 실수 · 시험 포인트</h3><ul className="mistakes">{l.mistakes.map(m=><li key={m}><TriangleAlert size={16}/>{m}</li>)}</ul>{l.verification&&<div className="notice">{l.verification}</div>}</section>
    </details>
    {l.workedExamples.length>0?<Practice lesson={l}/>:l.id.startsWith("W")?<GuidedExample lesson={l}/>:null}
    <QuickCheck lesson={l}/><LessonSelfChecks lesson={l}/><LessonSummary lesson={l}/>
    {!!l.sources.length&&<Sources refs={l.sources} supplements={l.supplements}/>}
    {l.chapter!==l.topic&&<Link className="button" to={l.id.startsWith("W")?`/handouts/web-week-${l.id.slice(1)}`:`/handouts/late-notion/${l.id}`}>관련 수업 필기 보기 →</Link>}
    <div className="chapter-unit-progress"><Link className="button" to={`/practice?unit=${l.id}`}>이 단원 확인 문제</Link><button onClick={()=>void run(readLesson(session.userId,l.id,!done))}><Check size={15}/>{done?'이 단원 읽기 완료 해제':'이 단원 읽기 완료'}</button></div>
  </>;
}
