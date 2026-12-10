import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Heading, BookmarkButton } from "../components/UI";
import { ChapterSummary } from "../components/ChapterSummary";
import { SourceLine } from "../components/Materials";
import { lateNotionBlueprints, lateNotionSources, lateNotionUnits } from "../content";
import { useStudy } from "../context";
import { newDraft, roundQuestions, shuffle } from "../engine";
import { readLesson, updateProfile } from "../storage";
import "./LateNotionStudy.css";

const root = "/cbt/late-notion";

const titanicFigures = [
  ["titanic-histograms", "특성별 히스토그램", "가로축이 서로 다릅니다. 운임(Fare)의 왼쪽 막대가 높고 오른쪽에 꼬리가 이어지는 형태를 확인하세요.", 5],
  ["titanic-boxplots", "특성별 박스플롯", "Age와 Fare의 중앙값·사분위 범위와 수염 밖 점을 찾으세요. 같은 세로축 때문에 범위가 작은 열은 아래쪽에 눌려 보입니다.", 6],
  ["titanic-means", "열별 평균", "Survived처럼 0/1인 열의 평균은 1의 비율입니다. PassengerId는 식별자이므로 평균의 크기를 특성의 중요도로 해석하지 않습니다.", 6],
  ["titanic-standard-deviations", "열별 표준편차", "Age와 Fare의 단위가 다릅니다. 한 막대가 더 높아도 단위가 다른 열의 상대적 변동을 바로 비교할 수는 없습니다.", 7],
] as const;

function TitanicFigures() {
  return <section className="late-notion-figures">
    <h2>타이타닉 원본 차트</h2>
    <div className="late-notion-figure-grid">
      {titanicFigures.map(([asset, title, guide, page]) => {
        const url = `${import.meta.env.BASE_URL}figures/late-notion/${asset}.png`;
        return <figure key={asset}>
          <a href={url} target="_blank" rel="noreferrer" aria-label={`${title} 원본 확대`}>
            <img src={url} alt={title} loading="lazy"/>
          </a>
          <figcaption><strong>{title} · PDF p{page}</strong><p>{guide}</p></figcaption>
        </figure>;
      })}
    </div>
  </section>;
}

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

  if (unit && !round) {
    const done = profile.progress.some(entry => entry.lessonId === unit.id && entry.completed);
    return <>
      <Link className="back-link" to={root}>← 11월 이후 노션 CBT</Link>
      <Heading eyebrow="핵심 필기" title={unit.title} description={unit.summary}/>
      <div className="actions">
        <BookmarkButton targetId={unit.id} kind="lesson"/>
        <button type="button" onClick={() => void run(readLesson(session.userId, unit.id, !done))}>
          {done ? "읽기 완료 해제" : "읽기 완료"}
        </button>
      </div>
      <article className="panel late-notion-note">
        {unit.notes.map((note, index) => <section key={note.title}>
          <ChapterSummary title={note.title} items={note.points.map(([term, meaning]) => ({ term, meaning }))}/>
          <SourceLine source={note.ref}/>
          {unit.id === "NT5" && index === 0 && <TitanicFigures/>}
        </section>)}
        <div className="actions">
          <Link className="button primary" to={root}>종합 회차 풀기 <ArrowRight size={16}/></Link>
          {profile.draft && <Link className="button" to="/quiz">이어서 풀기</Link>}
        </div>
      </article>
    </>;
  }

  return <>
    <Link className="back-link" to={round ? root : "/cbt"}>{round ? "← 11월 이후 노션 CBT" : "← 1~3장 CBT"}</Link>
    <Heading eyebrow="종합 CBT" title={round?.title ?? "11월 이후 노션 CBT"}
      description="타이타닉 EDA·모델 평가, K-Means, Hadoop·HDFS·YARN, Spark를 회차마다 함께 연습합니다."/>
    {profile.draft && <div className="notice">
      진행 중인 {profile.draft.title}가 있습니다. 새 회차를 시작하면 진행 중 풀이가 교체됩니다. <Link to="/quiz">이어서 풀기 →</Link>
    </div>}
    {round ? <section className="panel setup">
      <h2>{round.defaultCount}문항 · 시간 제한 없음</h2>
      <p>노션 자료 21문항과 Spark 보충 3문항. 문항별로 답안을 확인하고, 전체 제출하면 결과가 기록됩니다. 문항의 수치와 그래프는 연습용 예시입니다.</p>
      <label className="check-row"><input type="checkbox" checked={shuffleQuestions}
        onChange={event => setShuffleQuestions(event.target.checked)}/>문제 순서 섞기</label>
      <label className="check-row"><input type="checkbox" checked={shuffleChoices}
        onChange={event => setShuffleChoices(event.target.checked)}/>선지 순서 섞기</label>
      <div className="actions">
        <button type="button" className="primary" disabled={starting} onClick={() => void start()}>
          {starting ? "준비 중…" : "연습 시작"} <ArrowRight size={16}/>
        </button>
      </div>
    </section> : <>
      <div className="final-round-grid">
        {lateNotionBlueprints.map((item, index) => <article className="panel" key={item.id}>
          <h2>종합 {index + 1}회차</h2>
          <p>{item.defaultCount}문항 · 노션 21문항 / Spark 보충 3문항</p>
          <Link className="button primary" to={`/cbt/${item.id}`}>{index + 1}회차 선택 <ArrowRight size={16}/></Link>
        </article>)}
      </div>
      <section className="panel late-notion-catalog">
        <h2>출제 범위와 핵심 필기</h2>
        <p>11월 1일 이후 수정된 노션 자료 7개와 Spark 보충 PDF 2개를 반영했습니다.</p>
        <ul className="late-notion-note-links">
          {lateNotionUnits.map(item => <li key={item.id}>
            <Link to={`${root}?unit=${item.id}`}>{item.title}</Link>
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
