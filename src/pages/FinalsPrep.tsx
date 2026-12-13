import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Heading } from "../components/UI";
import { finalsPrepBlueprints, finalsPrepRounds } from "../content/finals-prep";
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

  return <section className="panel empty">
    <h1>기말고사 회차를 찾을 수 없습니다.</h1>
    <Link to="/">학습 대시보드</Link>
  </section>;
}
