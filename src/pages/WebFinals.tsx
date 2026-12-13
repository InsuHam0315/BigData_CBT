import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Heading } from "../components/UI";
import { webFinalsPath, webFinalsRounds } from "../content/web-finals";
import { useStudy } from "../context";
import { newDraft, roundQuestions, shuffle } from "../engine";
import { updateProfile } from "../storage";
import type { ExamDraft } from "../types";

export function WebFinals() {
  const { number } = useParams();
  const round = webFinalsRounds.find(item => String(item.number) === number);
  const { profile, session, run } = useStudy();
  const navigate = useNavigate();
  const [feedbackMode, setFeedbackMode] = useState<NonNullable<ExamDraft["feedbackMode"]>>("per-question");
  const starting = useRef(false);
  const [busy, setBusy] = useState(false);

  async function start() {
    if (!round || starting.current) return;
    starting.current = true;
    setBusy(true);
    try {
      const draft = newDraft(session.userId, "practice", round.title, shuffle(roundQuestions(round)), 0, true);
      draft.feedbackMode = feedbackMode;
      const saved = await run(updateProfile(session.userId, current => { current.draft = draft; }));
      if (saved) navigate("/quiz");
    } finally {
      starting.current = false;
      setBusy(false);
    }
  }

  return <>
    <Link className="back-link" to={round ? webFinalsPath : "/cbt"}><ArrowLeft size={15}/>{round ? "기말고사 CBT 회차 선택" : "CBT 전체"}</Link>
    <Heading eyebrow="웹 교안 1~6주차" title={round?.title ?? "기말고사 CBT"}
      description="3회차 · 회차당 20문항 · 4지선다 · 시간 제한 없음"/>
    {profile.draft && <div className="notice">
      진행 중인 {profile.draft.title}가 있습니다. 새로 시작하면 현재 풀이가 교체됩니다. <Link to="/quiz">이어서 풀기</Link>
    </div>}
    {round ? <section className="panel setup">
      <h2>정답 확인 방식</h2>
      <fieldset className="finals-feedback">
        <legend className="sr-only">정답 확인 방식</legend>
        <label className="check-row">
          <input type="radio" name="finals-feedback" checked={feedbackMode === "per-question"} onChange={() => setFeedbackMode("per-question")}/>
          문항별 정답 확인
        </label>
        <p>선지를 고르고 ‘답안 확인’을 누르면 해당 문항의 정답과 해설이 열립니다.</p>
        <label className="check-row">
          <input type="radio" name="finals-feedback" checked={feedbackMode === "after-submit"} onChange={() => setFeedbackMode("after-submit")}/>
          전체 제출 후 정답 확인
        </label>
        <p>풀이 중에는 선택한 답을 보여 줍니다. 전체 제출 후 점수와 해설이 열립니다.</p>
      </fieldset>
      <p>응시할 때마다 문제와 보기 순서를 섞습니다.</p>
      <div className="actions"><button className="primary" disabled={busy} onClick={() => void start()}>
        {busy ? "준비 중…" : "풀이 시작"}<ArrowRight size={16}/>
      </button></div>
    </section> : <section className="panel catalog-section whole-catalog">
      <h2>회차 선택</h2>
      {number && <p role="status">해당 회차를 찾을 수 없습니다.</p>}
      <div className="whole-links">{webFinalsRounds.map(item => {
        const last = profile.attempts.filter(attempt => attempt.title === item.title)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
        return <Link className="button" key={item.id} to={`${webFinalsPath}/${item.number}`}>
          <strong>{item.number}회차</strong><span>4지선다 {item.defaultCount}문항</span>
          <small>{last ? `최근 ${last.score}점` : "미응시"}</small>
        </Link>;
      })}</div>
    </section>}
  </>;
}
