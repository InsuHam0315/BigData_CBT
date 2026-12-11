import { ArrowLeft, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { ChapterSummary } from "../components/ChapterSummary";
import { Code } from "../components/Materials";
import { BookmarkButton, Heading } from "../components/UI";
import { finalsPrepPath, finalsWeek06Id } from "../content/finals-prep";
import { webWeek06Path, week06Notes, week06Summary } from "../content/web-week06";
import { useStudy } from "../context";
import { readLesson } from "../storage";
import "./WebWeek03.css";

const figures = [
  {section:"flow", name:"flow", caption:"그림 6-1 · MapReduce 전체 데이터 흐름", alt:"입력 스플릿, 맵, 파티션, 정렬에 이어 리듀스의 셔플, 집계, 출력이 이어지는 흐름"},
  {section:"shuffle", name:"shuffle", caption:"그림 6-2 · 맵 측 스필·병합과 리듀스 측 페치·그룹화", alt:"맵 출력 버퍼에서 스필 파일을 만들고 병합한 뒤, 각 Reducer가 HTTP로 담당 데이터를 가져와 병합하는 도식"},
  {section:"combiner", name:"combiner", caption:"그림 6-3 · 맵 안에서 3개 레코드를 1개로 축약하는 예", alt:"Combiner 없이 the 1 세 건을 보내고, 적용 시 the 3 한 건을 보내는 비교"},
  {section:"combiner", name:"counters", caption:"그림 6-4 · 교안의 맵 태스크 4개 셔플 비교 예시", alt:"M1에서 M4까지 Combiner 적용 전과 후의 셔플 레코드 수를 비교한 막대그래프. 값은 아래 표에 있습니다."},
] as const;

const counterRows = [
  ["M1", "2,240", "186"],
  ["M2", "2,180", "181"],
  ["M3", "2,260", "188"],
  ["M4", "2,250", "187"],
  ["합계", "8,930", "742"],
] as const;

const compositeKeyExample = [
  'status, path, raw_count = line.rstrip("\\n").split("\\t", 2)',
  'key = (status, path)',
  'value = int(raw_count)',
].join("\n");

export function WebWeek06Link() {
  return <section className="panel handouts-announcement">
    <div><h2>6주차 웹 교안 · 맵리듀스 프로그래밍</h2><p>셔플, Combiner·Partitioner, 대표 패턴, 실습 카운터</p></div>
    <Link className="button primary" to={webWeek06Path}><FileText size={16}/>6주차 필기 보기</Link>
  </section>;
}

export function WebWeek06() {
  const { profile, session, run } = useStudy();
  const done = profile.progress.some(entry => entry.lessonId === finalsWeek06Id && entry.completed);

  return <div className="web-week03">
    <Link className="back-link" to="/handouts"><ArrowLeft size={15}/>수업 필기자료실</Link>
    <Heading eyebrow="6주차 웹 교안" title="맵리듀스 프로그래밍"
      description="MapReduce가 키를 분배하고 모으는 흐름을 읽고, Combiner를 적용할 수 있는 연산과 그 효과를 확인합니다."/>
    <p className="source-page">웹 본문·캡처와 다운로드 PDF 2–14쪽을 대조했습니다.</p>
    <div className="actions">
      <Link className="button" to={finalsPrepPath}>기말고사 학습실</Link>
      <BookmarkButton targetId={finalsWeek06Id} kind="lesson"/>
      <button type="button" onClick={() => void run(readLesson(session.userId, finalsWeek06Id, !done))}>{done ? "읽기 완료 해제" : "읽기 완료"}</button>
    </div>
    <article className="panel late-notion-note">
      {week06Notes.map(note => <section className="week03-section" key={note.id} id={note.id}>
        <ChapterSummary title={note.title} items={note.points.map(([term, meaning]) => ({term, meaning}))}/>
        <p className="source-page">PDF {note.pages}쪽</p>
        {figures.filter(figure => figure.section === note.id).map(figure => {
          const src = import.meta.env.BASE_URL + "figures/web-week06/" + figure.name + ".png";
          return <div className="week03-example" key={figure.name}><figure>
            <a href={src} target="_blank" rel="noreferrer" aria-label={figure.caption + " 확대"}>
              <img src={src} loading="lazy" alt={figure.alt}/>
            </a>
            <figcaption>{figure.caption}</figcaption>
          </figure></div>;
        })}
        {note.id === "combiner" && <>
          <div className="table-scroll"><table>
            <caption>셔플 비교 예시 · 단위는 천 레코드</caption>
            <thead><tr><th scope="col">맵 태스크</th><th scope="col">미적용</th><th scope="col">적용</th></tr></thead>
            <tbody>{counterRows.map(([task, before, after]) => <tr key={task}>
              <th scope="row">{task}</th><td>{before}</td><td>{after}</td>
            </tr>)}</tbody>
          </table></div>
          <p>교안의 Hadoop 3.4.1 의사분산 환경에서 512 MB 텍스트를 맵 태스크 4개와 Reducer 2개로 처리한 예입니다. 셔플 레코드는 8,930천 건 → 742천 건으로 약 91.7% 감소했습니다.</p>
        </>}
        {note.id === "lab" && <details className="week03-code">
          <summary>로그 실습 코드의 탭 파싱 점검</summary>
          <p>교안의 로그 Mapper는 상태코드·요청 경로·숫자 1을 각각 탭으로 구분합니다. 이 줄을 기존 WordCount Reducer가 첫 탭에서만 자르면 값이 경로와 숫자로 남아 <code>int()</code>에서 오류가 납니다.</p>
          <Code code={compositeKeyExample}/>
          <p>상태코드와 경로별로 집계하려면 Combiner와 Reducer가 이 형식을 읽고, Combiner는 상태코드·경로·부분합을 출력합니다. Hadoop 3.4.1의 Streaming에서는 Map 출력과 Reduce 출력의 키 필드 수를 모두 2로 맞춰야 Combiner 출력도 복합 키로 해석됩니다. 상태코드별 총합만 필요하면 Mapper의 키를 상태코드 하나로 구성할 수 있습니다.</p>
          <p><a href="https://hadoop.apache.org/docs/r3.4.1/hadoop-streaming/HadoopStreaming.html">Apache Hadoop Streaming 문서</a></p>
        </details>}
      </section>)}
      <ChapterSummary items={week06Summary}/>
      <div className="actions">
        <Link className="button primary" to={finalsPrepPath + "/weeks03-06-practice"}>3~6주차 종합 CBT 풀기</Link>
        {profile.draft && <Link className="button" to="/quiz">이어서 풀기</Link>}
      </div>
    </article>
  </div>;
}
