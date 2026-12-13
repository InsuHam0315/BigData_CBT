import { useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Heading } from "../components/UI";
import { finalsPrepBlueprints, finalsPrepPath, finalsPrepRounds } from "../content/finals-prep";
import { webWeek03Path } from "../content/web-week03";
import { webWeek04Path } from "../content/web-week04";
import { webWeek05Path } from "../content/web-week05";
import { webWeek06Path } from "../content/web-week06";
import { comprehensiveBlueprints } from "../content";
import { useStudy } from "../context";
import { newDraft, roundQuestions, shuffle } from "../engine";
import { updateProfile } from "../storage";

const handoutPaths = [webWeek03Path, webWeek04Path, webWeek05Path, webWeek06Path];

export function FinalsPrep() {
  const { roundId } = useParams();
  const navigate = useNavigate();
  const { profile, session, run } = useStudy();
  const whole = comprehensiveBlueprints.find(item => item.id === roundId);
  const round = whole ? { ...whole, unitCount: 0 } : finalsPrepRounds.find(item => item.id === roundId);
  const blueprint = whole ?? finalsPrepBlueprints.find(item => item.id === roundId);
  const [shuffleQuestions, setShuffleQuestions] = useState(false);
  const [shuffleChoices, setShuffleChoices] = useState(profile.settings.shuffle);
  const [starting, setStarting] = useState(false);

  async function start() {
    if (!round || !blueprint || starting) return;
    setStarting(true);
    try {
      const questions = roundQuestions(blueprint);
      const draft = newDraft(session.userId, round.mode, blueprint.title,
        shuffleQuestions ? shuffle(questions) : questions, blueprint.defaultMinutes, shuffleChoices);
      const saved = await run(updateProfile(session.userId, current => {
        current.draft = draft;
        current.settings.shuffle = shuffleChoices;
      }));
      if (saved) navigate("/quiz");
    } finally {
      setStarting(false);
    }
  }

  if (round && blueprint) return <>
    <Link className="back-link" to={round.mode === "practice" ? "/cbt" : "/mock"}><ArrowLeft size={15}/>{round.mode === "practice" ? "CBT 전체" : "모의고사 전체"}</Link>
    <Heading eyebrow="기말고사 대비" title={round.title}
      description={round.mode === "practice"
        ? "시간 제한 없이 풀고 문항별 답안 확인으로 바로 복습합니다."
        : "제한 시간 안에 풉니다. 문항별 해설과 전체 제출 후 오답 기록을 확인할 수 있습니다."}/>
    {profile.draft && <div className="notice">진행 중인 풀이가 있습니다. 새로 시작하면 진행 중인 풀이가 교체됩니다. <Link to="/quiz">이어서 풀기</Link></div>}
    <section className="panel setup">
      <h2>4지선다 {blueprint.defaultCount}문항 · {round.mode === "exam" ? `${blueprint.defaultMinutes}분` : "시간 제한 없음"}</h2>
      {whole && <p>{whole.description}</p>}
      {round.unitCount > 1 && <p>3~{round.unitCount + 2}주차에서 각각 8문항씩 섞었습니다.</p>}
      <label className="check-row"><input type="checkbox" checked={shuffleQuestions} onChange={event => setShuffleQuestions(event.target.checked)}/>문제 순서 섞기</label>
      <label className="check-row"><input type="checkbox" checked={shuffleChoices} onChange={event => setShuffleChoices(event.target.checked)}/>선지 순서 섞기</label>
      <div className="actions">
        <button className="primary" disabled={starting} onClick={() => void start()}>
          {starting ? "준비 중…" : round.mode === "exam" ? "모의고사 시작" : "연습 시작"} <ArrowRight size={16}/>
        </button>
        {handoutPaths.slice(0, round.unitCount).map((path, index) =>
          <Link className="button" key={path} to={path}>{index + 3}주차 핵심 필기</Link>
        )}
      </div>
    </section>
    {whole && <nav className="actions" aria-label="전 범위 회차 선택">
      {comprehensiveBlueprints.filter(b => b.mode === whole.mode).map(b =>
        <Link key={b.id} to={`/${b.mode === "exam" ? "mock" : "cbt"}/${b.id}`}
          aria-current={b.id === whole.id ? "page" : undefined}
          className={b.id === whole.id ? "button primary" : "button"}>{b.number}회차</Link>
      )}
    </nav>}
  </>;

  if (roundId) return <section className="panel empty">
    <h1>기말고사 회차를 찾을 수 없습니다.</h1>
    <Link to={finalsPrepPath}>기말고사 학습실</Link>
  </section>;

  return <>
    <Heading eyebrow="기말고사 대비" title="기말고사 학습실"
      description="강의자료의 핵심 필기와 Summary를 읽고, CBT와 모의고사를 푼 뒤 오답노트에서 복습하세요."/>
    <section className="panel">
      <h2>전 범위 학습자료</h2>
      <div className="actions">
        <Link className="button" to="/lessons?view=chapters">A~H 장별 강의</Link>
        <Link className="button" to="/lessons">1~3장 보충 강의</Link>
        <Link className="button" to="/notebook">수업 필기노트</Link>
        <Link className="button" to="/handouts/late-notion">노션 강의자료</Link>
        <Link className="button" to="/handouts/late-notion/NTML">5주차 첨부 · 빅데이터 분석과 머신러닝</Link>
        <Link className="button" to="/figures">원본 차트</Link>
        <Link className="button" to="/reading">자료 해석 사례</Link>
      </div>
      <div className="actions">
        <Link className="button primary" to="/cbt">전 범위 종합 CBT 1~5회</Link>
        <Link className="button" to="/mock">전 범위 종합 모의고사 1~5회</Link>
      </div>
    </section>
    <h2>3~6주차 웹 교안</h2>
    <section className="panel handouts-announcement">
      <div><h2>3주차 · 넷플릭스와 타이타닉 EDA</h2><p>핵심 필기, 집계표, 차트, Summary</p></div>
      <Link className="button primary" to={webWeek03Path}><BookOpen size={16}/>3주차 강의자료·필기 열기</Link>
    </section>
    <section className="panel handouts-announcement">
      <div><h2>4주차 · 하둡과 분산 파일시스템</h2><p>핵심 필기, 아키텍처·복제 도식, Hyper‑V 실습, Summary</p></div>
      <Link className="button primary" to={webWeek04Path}><BookOpen size={16}/>4주차 강의자료·필기 열기</Link>
    </section>
    <section className="panel handouts-announcement">
      <div><h2>5주차 · Hadoop Streaming WordCount</h2><p>Mapper·Shuffle·Reducer 흐름, 로컬·분산 비교, 실행 시간, Summary</p></div>
      <Link className="button primary" to={webWeek05Path}><BookOpen size={16}/>5주차 강의자료·필기 열기</Link>
    </section>
    <section className="panel handouts-announcement">
      <div><h2>6주차 · 맵리듀스 프로그래밍</h2><p>실행 흐름, Combiner·Partitioner, 대표 패턴, 카운터, Summary</p></div>
      <Link className="button primary" to={webWeek06Path}><BookOpen size={16}/>6주차 강의자료·필기 열기</Link>
    </section>
    <section>
      <h2>3~6주차 종합 회차</h2>
      <div className="final-round-grid">
        {finalsPrepBlueprints.filter(item => item.caseIds.length === handoutPaths.length).map(item => <article className="panel" key={item.id}>
          <h3>{item.title}</h3>
          <p>{item.defaultCount}문항 · {item.id.endsWith("-practice") ? "시간 제한 없음" : item.defaultMinutes + "분"}</p>
          <Link className="button" to={`${finalsPrepPath}/${item.id}`}>회차 선택 <ArrowRight size={16}/></Link>
        </article>)}
      </div>
    </section>
    <div className="actions">
      <Link className="button" to={`${finalsPrepPath}/week03-practice`}>3주차 CBT 연습</Link>
      <Link className="button" to={`${finalsPrepPath}/week03-mock`}>3주차 미니 모의고사</Link>
      <Link className="button" to={`${finalsPrepPath}/weeks03-04-practice`}>3·4주차 종합 CBT</Link>
      <Link className="button" to={`${finalsPrepPath}/weeks03-04-mock`}>3·4주차 종합 모의고사</Link>
      <Link className="button" to={finalsPrepPath + "/weeks03-05-practice"}>3~5주차 종합 CBT</Link>
      <Link className="button" to={finalsPrepPath + "/weeks03-05-mock"}>3~5주차 종합 모의고사</Link>
    </div>
    <div className="actions"><Link className="button" to="/wrong">오답노트</Link><Link className="button" to="/records">학습기록</Link></div>
  </>;
}
