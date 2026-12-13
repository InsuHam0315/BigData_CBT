import { useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Heading } from "../components/UI";
import { lateNotionBlueprints, lateNotionSources, lateNotionUnits } from "../content";
import { useStudy } from "../context";
import { newDraft, roundQuestions, shuffle } from "../engine";
import { updateProfile } from "../storage";
import { lateNotionHandoutsPath } from "./LateNotionHandouts";

const root = "/cbt/late-notion";

export function LateNotionStudy() {
  const { roundId } = useParams();
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const { profile, session, run } = useStudy();
  const round = lateNotionBlueprints.find(item => item.id === roundId);
  const unit = lateNotionUnits.find(item => item.id === search.get("unit"));
  const [shuffleChoices, setShuffleChoices] = useState(profile.settings.shuffle);
  const [shuffleQuestions, setShuffleQuestions] = useState(false);
  const [starting, setStarting] = useState(false);

  async function start() {
    if (!round || starting) return;
    const ids = roundQuestions(round);
    setStarting(true);
    try {
      const draft = newDraft(session.userId, "practice", round.title,
        shuffleQuestions ? shuffle(ids) : ids, round.defaultMinutes, shuffleChoices);
      const saved = await run(updateProfile(session.userId, current => {
        current.draft = draft;
        current.settings.shuffle = shuffleChoices;
      }));
      if (saved) navigate("/quiz");
    } finally {
      setStarting(false);
    }
  }

  if (unit && !round) return <Navigate replace to={`${lateNotionHandoutsPath}/${unit.id}`}/>;

  return <>
    <Link className="back-link" to={round ? root : "/cbt"}>{round ? "← 노션 CBT" : "← CBT 전체"}</Link>
    <Heading eyebrow="종합 CBT" title={round?.title ?? "노션 CBT"}
      description={round?.description ?? "타이타닉부터 Spark까지 종합 3회차와 5주차 머신러닝 첨부자료 전용 회차를 제공합니다."}/>
    {profile.draft && <div className="notice">
      진행 중인 {profile.draft.title}가 있습니다. 새 회차를 시작하면 진행 중 풀이가 교체됩니다. <Link to="/quiz">이어서 풀기 →</Link>
    </div>}
    {round ? <section className="panel setup">
      <h2>{round.defaultCount}문항 · 시간 제한 없음</h2>
      <p>{round.id === "late-notion-4" ? "5주차 노션 첨부자료 기반 4지선다입니다." : "노션 자료 21문항과 Spark 보충 3문항."} 문항별로 답안을 확인하고, 전체 제출하면 결과가 기록됩니다. 문항의 수치와 그래프는 연습용 예시입니다.</p>
      <label className="check-row"><input type="checkbox" checked={shuffleQuestions}
        onChange={event => setShuffleQuestions(event.target.checked)}/>문제 순서 섞기</label>
      <label className="check-row"><input type="checkbox" checked={shuffleChoices}
        onChange={event => setShuffleChoices(event.target.checked)}/>선지 순서 섞기</label>
      <div className="actions">
        <button type="button" className="primary" disabled={starting} onClick={() => void start()}>
          {starting ? "준비 중…" : "연습 시작"} <ArrowRight size={16}/>
        </button>
        {round.id === "late-notion-4" && <Link className="button" to={lateNotionHandoutsPath + "/NTML"}>5주차 첨부 필기</Link>}
      </div>
    </section> : <>
      <div className="final-round-grid">
        {lateNotionBlueprints.map((item, index) => <article className="panel" key={item.id}>
          <h2>{index === 3 ? "5주차 첨부 · 머신러닝" : `종합 ${index + 1}회차`}</h2>
          <p>{item.defaultCount}문항 · {index === 3 ? "5V·텍스트 마이닝·성능 평가" : "노션 21문항 / Spark 보충 3문항"}</p>
          <Link className="button primary" to={`/cbt/${item.id}`}>{index + 1}회차 선택 <ArrowRight size={16}/></Link>
        </article>)}
      </div>
      <section className="panel late-notion-catalog">
        <h2>출제 범위와 핵심 필기</h2>
        <p>노션 자료 7개와 5주차 첨부 PDF, Spark 보충 PDF 2개를 반영했습니다.</p>
        <ul className="late-notion-note-links">
          {lateNotionUnits.map(item => <li key={item.id}>
            <Link to={`${lateNotionHandoutsPath}/${item.id}`}>{item.title}</Link>
            <p>{item.summary}</p>
          </li>)}
        </ul>
        <details>
          <summary>출제에 사용한 PDF {lateNotionSources.length}개</summary>
          <ul>{lateNotionSources.map(source => <li key={source.id}>
            {source.filename} · {source.pages}쪽{source.role === "supplement" && " · 보충"}
          </li>)}</ul>
        </details>
      </section>
    </>}
  </>;
}
