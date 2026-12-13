import {useState} from 'react';
import {Link,useNavigate,useParams} from 'react-router-dom';
import {ArrowRight,Timer} from 'lucide-react';
import {courseBlueprints,courseQuestions,courseTopics, allTopics, comprehensiveBlueprints} from '../content';
import {chapterLessons} from '../content/chapters';
import {useStudy} from '../context';
import {newDraft,roundQuestions} from '../engine';
import {updateProfile} from '../storage';
import {Heading} from '../components/UI';
import {AssessmentScope} from '../components/AssessmentScope';


export function CourseFacts(){return <div className="course-facts"><span>PDF 4개 전체 · 169쪽</span><span>22개 장 · 원본 차트·그림 25개</span><span>5회 × 40문항</span><span>강조 개념 25 / 40</span></div>;}

const materials = [
  ["/lessons", "장별 핵심노트", "A~L 12개 장 · 개념, 차트, 코드와 자가 점검"],
  ["/handouts", "수업 필기자료", "수업 필기본 원본과 웹 교안·노션 자료 확인"],
  ["/review", "시험 직전 정리", "전체 범위의 용어와 코드, 자주 하는 실수 복습"],
];
const finalsWeeks=["넷플릭스·타이타닉 EDA","HDFS와 YARN","Hadoop Streaming","MapReduce 프로그래밍"];

export function CourseHome(){
  const {profile} = useStudy();
  const done = chapterLessons.filter(l=>profile.progress.some(p=>p.lessonId===l.id && p.completed)).length;
  const resume=chapterLessons.find(l=>l.id===profile.lastLessonId)??chapterLessons.find(l=>!profile.progress.some(p=>p.lessonId===l.id&&p.completed));
  return <>
    <section className="hero glass final-hero">
      <div className="hero-copy">
        <span className="eyebrow">빅데이터 · 학습 대시보드</span>
        <h1>중간부터 기말까지<br/><em>전 범위 학습</em></h1>
        <p>장별 핵심노트를 읽고, 전 범위 4지선다 문제로 이해한 내용을 확인하세요.</p>
        <div className="actions">
          <Link className="button primary" to="/cbt">전 범위 CBT 1~5회 <ArrowRight size={16}/></Link>
          <Link className="button" to="/mock"><Timer size={16}/>전 범위 종합 모의고사 1~5회</Link>
          {resume&&<Link className="button" to={'/lessons/'+resume.id}>{profile.lastLessonId===resume.id?'이어서 공부하기':'다음 단원 공부하기'} · {resume.title}</Link>}
        </div>
      </div>
      <div className="final-blueprint">
        <span className="eyebrow">장별 학습 진도</span>
        <strong>{done}<small> / {chapterLessons.length}단원</small></strong>
        <progress value={done} max={chapterLessons.length} aria-label="장별 학습 진도"/>
        <p><Link to="/records?view=progress">단원별 진도 보기 →</Link></p>
        <Link to="/wrong">복습할 오답 {profile.wrongNotes.filter(w=>!w.resolved).length}개</Link>
      </div>
    </section>
    {profile.draft && <div className="notice">{profile.draft.title} 풀이 중 · <Link to="/quiz">이어서 풀기 →</Link></div>}
    <section>
      <div className="section-title"><h2>학습자료</h2><Link to="/guide">시험 범위·학습 안내 →</Link></div>
      <div className="final-chapter-grid course-document-grid">
        {materials.map(([path,title,info])=><Link className="chapter-card panel" key={path} to={path}>
          <h2>{title}</h2><p>{info}</p><ArrowRight size={18}/>
        </Link>)}
      </div>
    </section>
    <section className="panel dashboard-finals">
      <div className="section-title"><h2>기말고사 대비</h2><Link to="/lessons?view=summary">전체 Summary →</Link></div>
      <p>중간고사 범위도 포함됩니다. 주차별 교안을 확인하고 타이타닉부터 Spark까지 이어서 복습하세요.</p>
      <div className="dashboard-weeks">{finalsWeeks.map((title,i)=>
        <Link key={title} to={'/handouts/web-week-0'+(i+3)} aria-label={i+3+'주차 강의자료·필기 열기'}><strong>{i+3}주차</strong> {title}</Link>)}</div>
      <div className="actions">
        <Link className="button" to="/lessons/chapter/I">I~L 핵심노트</Link>
        <Link className="button" to="/lessons/NTML">5주차 첨부 · 머신러닝</Link>
        <Link className="button" to="/handouts/late-notion">노션 자료</Link>
        <Link className="button" to="/wrong">오답 복습</Link>
      </div>
    </section>
  </>;
}

export function CourseGuide(){
  const paper = comprehensiveBlueprints.find(b => b.mode === "exam")!;
  return <>
    <Heading eyebrow="기말고사 대비" title="시험 범위·학습 안내" description="중간고사 범위를 포함한 전체 수업 자료를 함께 공부합니다."/>
    <section className="panel final-note">
      <h2>전 범위 종합 문제</h2>
      <p>장별 핵심노트와 교재, 필기본, 웹 교안, 노션 자료의 {allTopics.length}개 주제를 모두 포함합니다. CBT와 모의고사는 각각 5회이며, 매회 4지선다 {paper.defaultCount}문항입니다. 전체 10회에 같은 문항을 두 번 넣지 않았습니다. CBT는 시간 제한이 없고 모의고사는 {paper.defaultMinutes}분입니다.</p>
      <p>문항은 학습용 예상문제입니다. 문항별로 해설을 확인하고 전체 제출 후 오답노트에서 연결 강의로 돌아갈 수 있습니다.</p>
      <div className="actions"><Link className="button primary" to="/cbt">CBT 전체</Link><Link className="button" to="/mock">모의고사 전체</Link></div>
      <h2>자료별 복습</h2>
      <p>CBT와 모의고사 화면에서 ‘자료별 복습’을 펼치면 웹 교안 문제를 주차별로 풀 수 있습니다.</p>
      <p>CBT에서는 노션과 교재 1~3장을, 모의고사에서는 수업 필기본을 따로 복습할 수 있습니다.</p>
      <div className="actions"><Link className="button" to="/guide/chapters">장별 학습 안내</Link><Link className="button" to="/review">시험 직전 정리</Link><Link className="button" to="/account?view=backup">기록 백업</Link></div>
    </section>
  </>;
}

export function CourseStart(){
 const {roundId}=useParams();const {profile,session,run,setError}=useStudy();const navigate=useNavigate();
 const round=courseBlueprints.find(r=>r.id===roundId);const [minutes,setMinutes]=useState(60),[mix,setMix]=useState(profile.settings.shuffle),[starting,setStarting]=useState(false);
 const start=async()=>{if(!round||starting)return;if(!Number.isInteger(minutes)||minutes<1||minutes>240){setError('시험 시간은 1~240분의 정수로 입력하세요.');return;}setStarting(true);try{const draft=newDraft(session.userId,'exam',`${round.title} · 필기본 PDF 4개 · 시험`,roundQuestions(round),minutes,mix);const saved=await run(updateProfile(session.userId,p=>{p.draft=draft;p.settings.shuffle=mix;}));if(saved)navigate('/quiz');}finally{setStarting(false);}};
 return <><Heading eyebrow="MOCK EXAM · ANNOTATED PDFS" title={round?.title??'종합 모의고사 1~5회차'} description="환경·개요, 빅데이터란, 인프라, Netflix의 개념을 매 회차에 섞은 종합 시험입니다."/><AssessmentScope section="mock"/><CourseFacts/><div className="notice course-concept-notice"><strong>개념 이해·적용 개정판</strong><p>제시된 상황·표·코드·그래프를 해석해 풀어 보세요. 계산에 필요한 수치와 조건은 문제 안에 제공합니다. 자료의 쪽수나 예시 숫자를 외울 필요가 없습니다.</p></div>{profile.draft&&<div className="notice">진행 중: {profile.draft.title}. 새로 시작하면 진행 중 풀이가 교체됩니다. <Link to="/quiz">이어서 풀기 →</Link></div>}{!round?<div className="final-round-grid course-round-grid">{courseBlueprints.map((r,i)=><article className="panel" key={r.id}><span className="eyebrow">ROUND {i+1} · 필기본 4개 전체</span><h2>{r.title}</h2><p>40문항 · PDF 4개 종합 · 개념 적용판</p><p className="muted">교수님 강조 25 · 일반 15<br/>중하 32 · 중 6 · 상 2</p><Link className="button primary" to={`/mock/${r.id}`}>회차 선택<ArrowRight size={16}/></Link></article>)}</div>:<section className="panel setup"><h2>응시 설정 · 40문항</h2><p>환경·빅데이터·인프라·Netflix 전체에서 출제합니다. 장별 묶음이 아닌 혼합 순서이며, 원본 차트가 필요한 문항은 문제 안에 제공합니다.</p><div className="scope-chapter-counts">{courseTopics.map(t=><span className="tag" key={t.id}>{t.title} {round.questionIds!.filter(id=>courseQuestions.find(q=>q.id===id)?.topic===t.id).length}문항</span>)}</div><p>강조 개념 25/40 · 정답 위치 1~4번 각 10개</p><label>연습용 제한 시간 (분)<input type="number" min={1} max={240} value={minutes} onChange={e=>setMinutes(Number(e.target.value))}/></label><label className="check-row"><input type="checkbox" checked={mix} onChange={e=>setMix(e.target.checked)}/>선지 순서 섞기 · 정답 위치 균형 유지</label><div className="actions"><button className="primary" disabled={starting} onClick={()=>void start()}>{starting?'준비 중…':'시험 시작'}<ArrowRight size={16}/></button><Link className="button" to="/mock?review=1">다른 회차</Link><Link className="button" to="/notebook">전체 필기노트</Link></div></section>}</>;
}
