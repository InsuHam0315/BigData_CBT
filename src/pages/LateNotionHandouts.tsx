import { BookOpen, ArrowLeft, ArrowRight } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { ChapterSummary } from "../components/ChapterSummary";
import { SourceLine } from "../components/Materials";
import { BookmarkButton, Heading } from "../components/UI";
import { lateNotionSources, lateNotionUnits } from "../content";
import { lateNotionExamples } from "../content/late-notion-examples";
import { useStudy } from "../context";
import { readLesson } from "../storage";
import "./LateNotionStudy.css";

export const lateNotionHandoutsPath = "/handouts/late-notion";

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

export function LateNotionHandoutLink() {
  return <section className="panel handouts-announcement">
    <div>
      <h2>노션 강의자료</h2>
      <p>타이타닉부터 Spark까지 · 노션 자료 7개와 5주차 첨부 PDF, Spark 보충 PDF 2개 기반</p>
    </div>
    <Link className="button" to={lateNotionHandoutsPath + "/NTML"}>5주차 첨부 · 빅데이터 분석과 머신러닝</Link>
    <Link className="button primary" to={lateNotionHandoutsPath}><BookOpen size={16}/>강의자료 보기 <ArrowRight size={16}/></Link>
  </section>;
}

function LateNotionHandoutUnit({unit}: {unit: typeof lateNotionUnits[number]}) {
  const { profile, session, run } = useStudy();
  const done = profile.progress.some(entry => entry.lessonId === unit.id && entry.completed);
  const example = lateNotionExamples[unit.id];
  return <>
    <Link className="back-link" to={lateNotionHandoutsPath}><ArrowLeft size={15}/>노션 강의자료</Link>
    <Heading eyebrow="수업 필기자료" title={unit.title} description={unit.summary}/>
    <div className="actions">
      {unit.id === "NT5" && <Link className="button" to={lateNotionHandoutsPath + "/NTML"}>5주차 첨부 · 빅데이터 분석과 머신러닝</Link>}
      {unit.id === "NTML" && <Link className="button primary" to="/cbt/late-notion-4">첨부자료 CBT 8문항</Link>}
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
      <section className="late-notion-example">
        <h2>{example.title}</h2>
        <div className="table-scroll"><table>
          <thead><tr>{example.columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{example.rows.map(row => <tr key={row[0]}>
            <th scope="row">{row[0]}</th>{row.slice(1).map((cell, i) => <td key={i}>{cell}</td>)}
          </tr>)}</tbody>
        </table></div>
        <p>{example.takeaway}</p>
        {example.refs.map(source => <SourceLine key={source.sourceId} source={source}/>)}
      </section>
      <ChapterSummary items={example.summary.map(([term, meaning]) => ({ term, meaning }))}/>
      <div className="actions">
        <Link className="button primary" to={unit.id === "NTML" ? "/cbt/late-notion-4" : "/cbt/late-notion"}>{unit.id === "NTML" ? "첨부자료 CBT 풀기" : "종합 CBT 풀기"} <ArrowRight size={16}/></Link>
        {profile.draft && <Link className="button" to="/quiz">이어서 풀기</Link>}
      </div>
    </article>
  </>;
}

export function LateNotionHandouts() {
  const { unitId } = useParams();
  const unit = lateNotionUnits.find(item => item.id === unitId);
  if (unit) return <LateNotionHandoutUnit unit={unit}/>;
  if (unitId) return <section className="empty panel">
    <h1>강의자료를 찾을 수 없습니다.</h1>
    <Link className="button" to={lateNotionHandoutsPath}>노션 강의자료 목록</Link>
  </section>;

  return <>
    <Link className="back-link" to="/handouts"><ArrowLeft size={15}/>수업 필기자료실</Link>
    <Heading eyebrow="수업 필기자료" title="노션 강의자료"
      description="노션 자료 7개와 5주차 첨부 PDF, Spark 보충 PDF 2개를 바탕으로 만든 개념 필기, 비교표, 실습 풀이 예제입니다."/>
    <div className="actions">
      <Link className="button" to="/cbt/late-notion">노션 CBT 전체 <ArrowRight size={16}/></Link>
    </div>
    <div className="handout-grid">
      {lateNotionUnits.map(item => {
        const sources = lateNotionSources.filter(source => item.notes.some(note => note.ref.sourceId === source.id));
        return <article className="panel handout-card" key={item.id}>
          <span className="tag">{sources[0].role === "supplement" ? "Spark 보충" : "노션 기반"}</span>
          <h2>{item.title}</h2>
          <p>{item.summary}</p>
          <div className="actions">
            <Link className="button primary" to={`${lateNotionHandoutsPath}/${item.id}`}>
              <BookOpen size={16}/>{item.title.split(" · ")[0]} 필기·Summary 열기 <ArrowRight size={16}/>
            </Link>
          </div>
          <ul className="late-notion-source-list">{sources.map(source => <li key={source.id}>
            {source.filename} · {source.pages}쪽
          </li>)}</ul>
        </article>;
      })}
    </div>
  </>;
}
