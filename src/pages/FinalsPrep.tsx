import { useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Heading } from "../components/UI";
import { finalsPrepBlueprints, finalsPrepPath, finalsPrepRounds } from "../content/finals-prep";
import { webWeek03Path } from "../content/web-week03";
import { useStudy } from "../context";
import { newDraft, roundQuestions, shuffle } from "../engine";
import { updateProfile } from "../storage";

export function FinalsPrep() {
  const { roundId } = useParams();
  const navigate = useNavigate();
  const { profile, session, run } = useStudy();
  const round = finalsPrepRounds.find(item => item.id === roundId);
  const blueprint = finalsPrepBlueprints.find(item => item.id === roundId);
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
    <Link className="back-link" to={finalsPrepPath}><ArrowLeft size={15}/>기말고사 학습실</Link>
    <Heading eyebrow="기말고사 대비 · 3주차" title={round.title}
      description={round.mode === "practice"
        ? "시간 제한 없이 풀고 문항별 답안 확인으로 바로 복습합니다."
        : "12분 동안 3주차 개념을 점검합니다. 문항별 해설과 전체 제출 후 오답 기록을 확인할 수 있습니다."}/>
    {profile.draft && <div className="notice">진행 중인 풀이가 있습니다. 새로 시작하면 진행 중인 풀이가 교체됩니다. <Link to="/quiz">이어서 풀기</Link></div>}
    <section className="panel setup">
      <h2>{blueprint.defaultCount}문항 · {round.mode === "exam" ? `${blueprint.defaultMinutes}분` : "시간 제한 없음"}</h2>
      <label className="check-row"><input type="checkbox" checked={shuffleQuestions} onChange={event => setShuffleQuestions(event.target.checked)}/>문제 순서 섞기</label>
      <label className="check-row"><input type="checkbox" checked={shuffleChoices} onChange={event => setShuffleChoices(event.target.checked)}/>선지 순서 섞기</label>
      <div className="actions">
        <button className="primary" disabled={starting} onClick={() => void start()}>
          {starting ? "준비 중…" : round.mode === "exam" ? "모의고사 시작" : "연습 시작"} <ArrowRight size={16}/>
        </button>
        <Link className="button" to={webWeek03Path}>3주차 핵심 필기</Link>
      </div>
    </section>
  </>;

  if (roundId) return <section className="panel empty">
    <h1>기말고사 회차를 찾을 수 없습니다.</h1>
    <Link to={finalsPrepPath}>기말고사 학습실</Link>
  </section>;

  return <>
    <Heading eyebrow="기말고사 대비" title="기말고사 학습실"
      description="강의자료의 핵심 필기와 Summary를 읽고, CBT와 모의고사를 푼 뒤 오답노트에서 복습하세요."/>
    <div className="notice">현재 반영 범위는 3주차 웹 교안입니다. 기말고사 전체 범위는 아직 확인되지 않았습니다.</div>
    <section className="panel handouts-announcement">
      <div><h2>3주차 · 넷플릭스와 타이타닉 EDA</h2><p>핵심 필기, 집계표, 차트, Summary</p></div>
      <Link className="button primary" to={webWeek03Path}><BookOpen size={16}/>강의자료·필기 열기</Link>
    </section>
    <section>
      <h2>3주차 문제 풀기</h2>
      <div className="final-round-grid">
        {finalsPrepRounds.map(item => <article className="panel" key={item.id}>
          <h3>{item.title}</h3>
          <p>{item.items.length}문항 · {item.mode === "practice" ? "시간 제한 없음" : "12분"}</p>
          <Link className="button" to={`${finalsPrepPath}/${item.id}`}>회차 선택 <ArrowRight size={16}/></Link>
        </article>)}
      </div>
    </section>
    <div className="actions"><Link className="button" to="/wrong">오답노트</Link><Link className="button" to="/records">학습기록</Link></div>
  </>;
}
