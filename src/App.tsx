import { AssessmentEntry } from "./pages/AssessmentEntry";
import { LateNotionHandouts } from "./pages/LateNotionHandouts";
import { WebWeek03 } from "./pages/WebWeek03";
import { WebWeek04 } from "./pages/WebWeek04";
import { WebWeek05 } from "./pages/WebWeek05";
import { WebWeek06 } from "./pages/WebWeek06";
import { FinalsPrep } from "./pages/FinalsPrep";
import { WebFinals } from "./pages/WebFinals";
import { Heading } from "./components/UI";
import { lazy, Suspense, useEffect, useState } from "react";
import {
  HashRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { ArrowRight, CircleUserRound, Database, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Moon, Sun, TriangleAlert, X } from "lucide-react";
import { StudyProvider, useStudy } from "./context";
import { chapterLessons as lessons, chapters as topics } from "./content/chapters";
import { cases, caseMap } from "./content";
import { guestSession, updateProfile } from "./storage";
import { Code, Materials, Sources } from "./components/Materials";
import { LessonEntry } from "./pages/FinalStudy";
import { Auth, Records, WrongNotes } from "./pages/Records";
import { Quiz, Results } from "./pages/Quiz";
import { FocusPracticeStart } from "./pages/QuizStart";
import { SidebarNav } from "./components/SidebarNav";
import { Guide } from "./pages/Guide";
import { Handouts } from "./pages/Handouts";
import {CourseHome,CourseGuide} from './pages/CourseStudy';

import "./style.css";
import "./pages/Quiz.css";
const Notebook = lazy(() => import('./pages/Notebook'));
const Figures = lazy(() => import('./pages/Figures'));
function Shell() {
  const {
    session,
    profile,
    ready,
    error,
    notice,
    busy,
    run,
    switchSession,
    setError,
  } = useStudy();
  const [mobile, setMobile] = useState(false);
  const [sidebarClosed,setSidebarClosed] = useState(()=>{
    try{return localStorage.getItem('bigdata-midterm-cbt:sidebar-closed')==='true';}
    catch{return false;}
  });
  function closeSidebar(){
    if(matchMedia('(max-width: 760px)').matches){setMobile(false);return;}
    setSidebarClosed(true);
    requestAnimationFrame(()=>document.getElementById('sidebar-reopen')?.focus());
  }
  useEffect(()=>{
    try{localStorage.setItem('bigdata-midterm-cbt:sidebar-closed',String(sidebarClosed));}
    catch{/* The menu remains usable when preference storage is unavailable. */}
  },[sidebarClosed]);
  const location = useLocation();
  const notebookRoute=/^\/(?:lessons|notebook)(?:\/|$)/.test(location.pathname);
  const scrollKey=notebookRoute?new URLSearchParams(location.search).get("view"):location.search;
  useEffect(() => { setMobile(false); }, [location.pathname, location.search]);
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname, scrollKey]);
  useEffect(() => {
    if(!mobile)return;
    const previous=document.activeElement as HTMLElement|null;
    const aside=document.querySelector<HTMLElement>('.sidebar');
    aside?.querySelector<HTMLElement>('a')?.focus();
    const close=(event:KeyboardEvent)=>{
      if(event.key==='Escape')setMobile(false);
      if(event.key==='Tab'){
        const items=[...aside!.querySelectorAll<HTMLElement>('a,button')].filter(el=>el.getClientRects().length>0);
        if(event.shiftKey&&document.activeElement===items[0]){event.preventDefault();items.at(-1)?.focus();}
        else if(!event.shiftKey&&document.activeElement===items.at(-1)){event.preventDefault();items[0]?.focus();}
      }
    };
    window.addEventListener('keydown',close);
    return()=>{window.removeEventListener('keydown',close);previous?.focus();};
  }, [mobile]);
  const completed = lessons.filter(l=>profile.progress.some(p=>p.lessonId===l.id&&p.completed)).length;
  if (!ready)
    return (
      <div className="loading">
        <Database />
        <p>학습 기록을 불러오는 중…</p>
      </div>
    );
  return (
    <div className={`app-shell ${sidebarClosed?'sidebar-closed':''}`}>
      <a className="skip" href="#main">
        본문으로 건너뛰기
      </a>
      {mobile && <button className="sidebar-backdrop" aria-label="메뉴 닫기" onClick={() => setMobile(false)} />}
      <aside id="study-sidebar" className={`sidebar glass ${mobile ? "open" : ""}`} inert={sidebarClosed&&!mobile}>
        <div className="sidebar-brand-row">
        <Link className="brand" to="/">
          <span className="brand-icon">
            <Database size={22} />
          </span>
          <span>
            빅데이터 학습실<small>EXAM STUDY LAB</small>
          </span>
        </Link>
        <button className="sidebar-collapse icon-btn" title="왼쪽 메뉴 접기" aria-label="왼쪽 메뉴 접기" aria-expanded={mobile||!sidebarClosed} aria-controls="study-sidebar" onClick={closeSidebar}><PanelLeftClose size={19}/></button>
        </div>
        <p className="sidebar-label">LEARN · READ · PRACTICE</p>
        <SidebarNav />
        <div className="sidebar-bottom">
          <div className="mini-progress">
            <span>장별 학습 진도</span>
            <b>
              {completed} / {lessons.length}단원
            </b>
          </div>
          <progress max={lessons.length} value={completed} />
          <p>자료를 읽고, 근거로 답하기.</p>
          <Link to="/account">
            <CircleUserRound size={17} />
            {session.displayName} · 로컬 프로필
          </Link>
        </div>
      </aside>
      <div className="main-wrap">
        <header className="topbar glass">
          <div className="topbar-left">
            {sidebarClosed&&<button id="sidebar-reopen" className="desktop-menu icon-btn" title="왼쪽 메뉴 펼치기" aria-label="왼쪽 메뉴 펼치기" aria-expanded={false} aria-controls="study-sidebar" onClick={()=>{setSidebarClosed(false);requestAnimationFrame(()=>document.querySelector<HTMLButtonElement>('.sidebar-collapse')?.focus());}}><PanelLeftOpen size={21}/></button>}
            <button
              className="mobile-menu icon-btn"
              aria-label="메뉴 열기"
              aria-expanded={mobile}
              onClick={() => setMobile(!mobile)}
            >
              {mobile ? <X /> : <Menu />}
            </button>
            <span className="crumb">
              BIG DATA <span>/</span> CBT · 모의고사 학습
            </span>
          </div>
          <div className="topbar-actions">
            <span className="save-state" role="status">
              {busy
                ? "저장 중…"
                : notice
                  ? "저장 상태 확인됨"
                  : "브라우저 로컬 기록"}
            </span>
            <button
              className="icon-btn"
              aria-label="테마 전환"
              onClick={() =>
                void run(
                  updateProfile(session.userId, (p) => {
                    p.settings.theme =
                      p.settings.theme === "dark" ? "light" : "dark";
                  }),
                )
              }
            >
              {profile.settings.theme === "dark" ? (
                <Sun size={18} />
              ) : (
                <Moon size={18} />
              )}
            </button>
            <Link className="user-chip" to="/account">
              <span className="avatar">{session.displayName[0]}</span>
              {session.displayName}
              <small>{session.guest ? "게스트" : "로컬"}</small>
            </Link>
            {!session.guest && (
              <button
                className="icon-btn"
                aria-label="로그아웃"
                onClick={() =>
                  void switchSession(guestSession()).catch((e) =>
                    setError(e.message),
                  )
                }
              >
                <LogOut size={18} />
              </button>
            )}
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          {error && (
            <div className="error-banner" role="alert">
              <TriangleAlert size={18} />
              {error}
              <button aria-label="오류 닫기" onClick={() => setError("")}>
                <X size={16} />
              </button>
            </div>
          )}
          <div className="sr-only" role="status" aria-live="polite">
            {notice}
          </div>
          <Routes>
            <Route path="/" element={<CourseHome />} />
            <Route path="/archive" element={<Navigate replace to="/" />} />
            <Route path="/archive/guide" element={<Navigate replace to="/guide/chapters" />} />
            <Route path="/archive/review" element={<Navigate replace to="/review" />} />
            <Route path="/archive/final-guide" element={<Navigate replace to="/guide" />} />
            <Route path="/guide" element={<CourseGuide />} />
            <Route path="/guide/chapters" element={<Guide />} />
            <Route path="/handouts/late-notion/:unitId?" element={<LateNotionHandouts key={location.pathname} />} />
            <Route path="/handouts/web-week-03" element={<WebWeek03 />} />
            <Route path="/handouts/web-week-04" element={<WebWeek04 />} />
            <Route path="/handouts/web-week-05" element={<WebWeek05 />} />
            <Route path="/handouts/web-week-06" element={<WebWeek06 />} />
            <Route path="/finals" element={<Navigate replace to="/" />} />
            <Route path="/finals/:roundId" element={<FinalsPrep key={session.userId + location.pathname} />} />
            <Route path="/handouts/:documentId?" element={<Handouts key={location.pathname} />} />
            <Route path="/notebook/:documentId?" element={<Suspense fallback={<p role="status">필기노트를 불러오는 중…</p>}><Notebook key={location.pathname}/></Suspense>} />
            <Route path="/figures/:figureId?" element={<Suspense fallback={<p role="status">원본 그림을 불러오는 중…</p>}><Figures key={location.pathname}/></Suspense>} />
            <Route path="/lessons/*" element={<LessonEntry />} />
            <Route
              path="/reading"
              element={<Reading key={location.search} />}
            />
            <Route path="/cbt/finals/:number?" element={<WebFinals key={session.userId + location.pathname}/>} />
            <Route
              path="/cbt/:roundId?"
              element={
                <AssessmentEntry section="cbt" key={"cbt" + session.userId + location.pathname + location.search} />
              }
            />
            <Route
              path="/mock/:roundId?"
              element={<AssessmentEntry section="mock" key={"mock" + session.userId + location.pathname + location.search} />}
            />
            <Route path="/practice" element={<FocusPracticeStart key={session.userId + location.search} />} />
            <Route path="/quiz" element={<Quiz key={session.userId} />} />
            <Route
              path="/results/:id"
              element={<Results key={session.userId} />}
            />
            <Route path="/wrong" element={<WrongNotes key={session.userId + location.search} />} />
            <Route path="/records" element={<Records />} />
            <Route path="/review" element={<Review />} />
            <Route path="/account" element={<Auth key={session.userId + location.search} />} />
            <Route
              path="*"
              element={
                <div className="empty">
                  <h1>페이지를 찾을 수 없습니다.</h1>
                  <Link to="/">홈으로</Link>
                </div>
              }
            />
          </Routes>
        </main>
        <footer>
          전 범위 CBT · 모의고사 · 직접 작성한 예상문제{" "}
          <span>학습 기록은 현재 브라우저에 보관</span>
        </footer>
      </div>
    </div>
  );
}
function Reading() {
  const location = useLocation(), navigate = useNavigate();
  const initial = new URLSearchParams(location.search).get("case");
  const [step, setStep] = useState(0);
  const kind = new URLSearchParams(location.search).get("kind") ?? "";
  const cid = initial ?? "";
  const data = caseMap[cid];
  if (!initial) {
    const visible = cases.filter((c) => kind === "graph" ? !!c.chart : kind === "code" ? !!c.code : kind === "table" ? !c.chart : true);
    return <>
      <Heading eyebrow="DATA READING LAB" title={kind === "graph" ? "그래프 자료 읽기" : kind === "code" ? "코드 자료 읽기" : kind === "table" ? "표 중심 자료 읽기" : "자료를 읽고, 근거를 찾기."} description="수업 범위에 맞춘 가상 자료입니다. 각 자료에서 축·단위·분모·코드 순서와 해석의 한계를 확인하세요." />
      <div className="actions catalogue-tabs">{[["", "전체 자료"], ["table", "표 중심"], ["graph", "그래프"], ["code", "코드"]].map(([k, label]) => <Link key={k} className={`button ${kind === k ? "primary" : ""}`} to={k ? `/reading?kind=${k}` : "/reading"} aria-current={kind === k ? "page" : undefined}>{label}</Link>)}</div>
      <p className="muted">{visible.length}개 자료</p>
      <div className="case-grid">{visible.map((c) => <article key={c.id} className="panel case-card"><div className="tags"><span className="tag">{c.id}</span><span className="tag">{c.chart ? "그래프" : "표"}{c.code ? " · 코드" : ""}</span></div><h2>{c.title}</h2><p>{c.scenario}</p><Link className="button" to={`/reading?case=${c.id}`}>자료 읽기<ArrowRight size={15} /></Link></article>)}</div>
    </>;
  }
  if (!data) return <div className="empty panel"><h1>자료를 찾을 수 없습니다.</h1><Link to="/reading">전체 자료 보기</Link></div>;
  return (
    <>
      <Heading
        eyebrow="DATA READING LAB"
        title="데이터가 말하는 만큼만."
        description="표를 바꿔 보고, 계산 기준을 확인하고, 그래프의 한계를 설명해 보세요."
      />
      <Link className="back-link" to="/reading">← 전체 자료</Link>
      <div className="reading-select">
        <label>
          사례 선택
          <select
            value={cid}
            onChange={(e) => {
              navigate(`/reading?case=${e.target.value}`);
              setStep(0);
            }}
          >
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id} · {c.title}
              </option>
            ))}
          </select>
        </label>
        <div className="actions compact">
          {[
            ["C18", "결측 전후"],
            ["C20", "다중값 펼치기"],
            ["C24", "건수 ↔ 구성비"],
          ].map(([id, label]) => (
            <button
              key={id}
              aria-pressed={cid === id}
              onClick={() => {
                navigate(`/reading?case=${id}`);
                setStep(0);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="reading-layout">
        <Materials key={cid} data={data} interactive />
        <aside className="reading-guide panel">
          <span className="eyebrow">READ IN FIVE STEPS</span>
          <h2>어떤 순서로 읽을까요?</h2>
          {[
            "축·열·단위",
            "범례와 조건",
            "분모와 유효 N",
            "같은 기준 비교",
            "해석의 한계",
          ].map((t, i) => (
            <button
              key={t}
              className={step === i ? "selected" : ""}
              onClick={() => setStep(i)}
            >
              <span>{i + 1}</span>
              {t}
            </button>
          ))}
          <p className="guide-text">{data.guide[step]}</p>
          <Link className="button primary" to={`/practice?case=${cid}`}>
            이 자료 확인 문제
            <ArrowRight size={15} />
          </Link>
          <Link className="button" to={`/lessons/${data.lessonId}`}>
            연결 강의
          </Link>
          <Sources refs={data.sources} supplements={data.supplements} />
        </aside>
      </div>
    </>
  );
}
function Review() {
  const params = new URLSearchParams(useLocation().search);
  const selectedTopic = params.get("topic"), checklist = params.get("view") === "checklist";
  const visible = topics.filter((t) => !selectedTopic || t.id === selectedTopic);
  return (
    <>
      <Heading
        eyebrow="LAST-MINUTE REVIEW"
        title={checklist ? "자료 해석 체크리스트" : selectedTopic ? `${visible[0]?.title ?? "선택 범위"} · 시험 직전 정리` : "시험 직전, 기준을 다시 확인."}
        description="용어보다 비교 기준을 기억하세요. 각 정리에서 대표 문제로 바로 연결됩니다."
      />
      {!checklist && <div className="review-grid">
        {visible.map((t) => (
          <section className="panel review-card" key={t.id}>
            <span className="topic-letter">{t.id}</span>
            <h2>{t.title}</h2>
            {lessons
              .filter((l) => l.chapter === t.id)
              .map((l) => (
                <details key={l.id}>
                  <summary>{l.title}</summary>
                  <div className="table-scroll">
                    <table>
                      <tbody>
                        {l.terms.map((r, i) => (
                          <tr key={i}>
                            {r.map((v, j) => (
                              <td key={j}>{v}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <Code code={l.code} />
                  <ul>
                    {l.mistakes.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                  <div className="actions">
                    <Link className="button" to={`/lessons/${l.id}`}>
                      강의
                    </Link>
                    <Link
                      className="button primary"
                      to={l.chapter===l.topic?`/practice?case=${l.caseIds[0]}`:`/practice?unit=${l.id}`}
                    >
                      대표 문제
                    </Link>
                  </div>
                </details>
              ))}
          </section>
        ))}
      </div>}
      <section className="panel">
        <h2>마지막 5단계</h2>
        <ol>
          <li>축·관찰 단위: 한 행, 점, 셀은 무엇인가?</li>
          <li>범례·필터: 무엇을 남기고 무엇을 제외했는가?</li>
          <li>분모·단위: 전체, 비결측, 고유 작품, 관계 중 무엇인가?</li>
          <li>비교: 같은 기간·같은 기준인가?</li>
          <li>한계: 추가 자료 없이 선호·인과·전체 역사로 확대하지 않았는가?</li>
        </ol>
      </section>
    </>
  );
}
export default function App() {
  return (
    <HashRouter>
      <StudyProvider>
        <Shell />
      </StudyProvider>
    </HashRouter>
  );
}
