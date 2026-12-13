import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Timer } from 'lucide-react';
import { finalLessons, finalTopics, finalBlueprints, finalQuestions,courseLessonDocument,courseLessons } from '../content';
import { useStudy } from '../context';
import { newDraft, roundQuestions } from '../engine';
import { updateProfile } from '../storage';
import { Heading } from '../components/UI';
import { lazy, Suspense } from 'react';
const Notebook = lazy(()=>import('./Notebook'));
import { AssessmentScope } from '../components/AssessmentScope';
import { chapterLessons } from '../content/chapters';

function ScopeFacts() {
  return <div className="scope-facts"><span>1~3장 개념·응용</span><span>1~3장 필기노트</span><span>5회 × 40문항</span><span>4지선다</span></div>;
}

export function LessonEntry() {
  const location=useLocation();
  const token=location.pathname.split('/').at(-1) ?? '';
  const topic=new URLSearchParams(location.search).get('topic');
  const course=courseLessons.find(l=>l.topic===topic);
  const document=courseLessonDocument[course?.id ?? token];
  if(document)return <Navigate replace to={`/notebook/${document}`}/>;
  const oldTopic = location.pathname.startsWith('/lessons/chapter/') ? token : topic;
  const unit = finalLessons.find(l=>l.topic===oldTopic) ?? chapterLessons.find(l=>l.topic===topic && l.topic!==l.chapter);
  if(unit)return <Navigate replace to={`/lessons/${unit.id}`}/>;
  return <Suspense fallback={<p role="status">핵심노트를 불러오는 중…</p>}><Notebook key={location.pathname}/></Suspense>;
}

export function FinalStart() {
 const {roundId}=useParams();
 const {profile,session,run}=useStudy();
 const navigate=useNavigate();
 const round=finalBlueprints.find(r=>r.id===roundId);
 const roundNumber=finalBlueprints.findIndex(r=>r.id===roundId)+1;
 const [mix,setMix]=useState(profile.settings.shuffle),[starting,setStarting]=useState(false);
 const start=async()=>{
  if(!round||starting)return;
  setStarting(true);
  try{const draft=newDraft(session.userId,'practice',`CBT ${roundNumber}회차 · 빅데이터1-3장.pdf · 연습`,roundQuestions(round),60,mix);const saved=await run(updateProfile(session.userId,p=>{p.draft=draft;p.settings.shuffle=mix;}));if(saved)navigate('/quiz');}finally{setStarting(false);}
 };
 return <><Heading eyebrow="CBT · BIG DATA CHAPTERS 1–3" title={round?`CBT ${roundNumber}회차`:'종합 CBT 1~5회차'} description="파이프라인·5V·자원과 성능·Netflix EDA를 종합해 상황에 적용합니다."/><AssessmentScope section="cbt"/><ScopeFacts/>{profile.draft&&<div className="notice">진행 중인 {profile.draft.title}가 있습니다. 새로 시작하면 진행 중 풀이를 교체합니다. <Link to="/quiz">이어서 풀기 →</Link></div>}{!round?<div className="final-round-grid">{finalBlueprints.map((r,i)=><article className="panel" key={r.id}><span className="eyebrow">ROUND {i+1} · 1~3장 전체</span><h2>CBT {i+1}회차</h2><p>40문항 · 빅데이터1-3장.pdf 종합</p><p className="muted">중하 32 · 중 6 · 상 2<br/>정답 1~4번 각각 10개</p><Link className="button primary" to={`/cbt/${r.id}`}>회차 선택<ArrowRight size={16}/></Link></article>)}</div>:<section className="panel setup"><h2>응시 설정 · 40문항</h2><p>1~3장의 개념을 묻는 종합 문제입니다. 계산·표 해석에 필요한 값은 문항 안에 제공하며, 해설에서 판단 근거와 풀이를 확인합니다.</p><p className="muted">출제 근거: 빅데이터1-3장.pdf · 개념 적용판 2026.10.21. 기존 응시·오답은 당시 문제로 보존됩니다.</p><div className="scope-chapter-counts">{finalTopics.map(t=><span className="tag" key={t.id}>{t.title.split(' · ')[0]} {round.questionIds!.filter(id=>finalQuestions.find(q=>q.id===id)?.topic===t.id).length}문항</span>)}</div><label className="check-row"><input type="checkbox" checked={mix} onChange={e=>setMix(e.target.checked)}/>선지 순서 섞기 · 정답 위치는 각 10개 유지</label><p className="muted">난이도: 상 2(5%) · 중 6(15%) · 중하 32(80%). 재접속해도 답안·문제 순서·선지 순서가 유지됩니다.</p><div className="actions"><button className="primary" disabled={starting} onClick={()=>void start()}>{starting?'준비 중…':'연습 시작'}<ArrowRight size={16}/></button><Link className="button" to="/cbt?review=1">다른 회차</Link><Link className="button" to="/lessons">장별 핵심노트</Link></div></section>}</>;
}
