import { Link } from "react-router-dom";
import { useStudy } from "../context";
import { readLesson } from "../storage";
import { lateNotionExamples } from "../content/late-notion-examples";
import { textbookRoutes, type ChapterLesson } from "../content/chapters";
import { codeExamples } from "../content/chapter-code";
import summaries from "../content/final/chapter-summaries.json";
import { ChapterSummary } from "./ChapterSummary";
import { Code, SourceLine, formatPages } from "./Materials";
import { BookmarkButton } from "./UI";
import { RelatedHandouts } from "../pages/Handouts";

export function TextbookLinks({unit}: {unit:string}) {
  const {profile,session,run}=useStudy();
  const route=textbookRoutes.find(r=>r.home===unit);
  if(!route)return null;
  const {book,links}=route;
  const done=profile.progress.some(p=>p.lessonId===book.id&&p.completed);
  return <details className="lesson-additional" id={book.id}>
    <summary>교재 연결 · {book.title} {done && "✓"}</summary>
    <p>교재 순서로 다시 보려면 아래 제목을 선택하세요. 각 항목의 설명과 코드는 해당 주제의 본문에서 읽을 수 있습니다.</p>
    <ol>{links.map(item=><li key={item.id}>
      <Link to={`/lessons/chapter/${item.chapter}?at=${item.id}`}>{item.lessonId} · {item.heading}</Link>
    </li>)}</ol>
    <ChapterSummary items={summaries[book.id as keyof typeof summaries].map(([term,meaning])=>({term,meaning}))}/>
    <RelatedHandouts lessonId={book.id}/>
    <div className="actions">
      <BookmarkButton targetId={book.id} kind="lesson"/>
      <button onClick={()=>void run(readLesson(session.userId,book.id,!done))}>{done?"교재 읽기 완료 해제":"교재 읽기 완료"}</button>
      <Link className="button" to={`/practice?topic=${book.topic}`}>교재 문제 복습</Link>
    </div>
  </details>;
}

export function ChapterSection({section:s,index,lessonId,children,expanded}: {
  section:ChapterLesson["sections"][number]; index:number; lessonId:string;
  children:React.ReactNode; expanded:boolean
}) {
  const example=s.anchor && codeExamples[s.anchor];
  const ref=s.source.sourceId;
  const path=ref.startsWith("W")?"/handouts/web-week-"+ref.slice(1):
    ref.startsWith("NT")?"/handouts/late-notion/"+(ref==="NTR"?"NTS":ref):null;
  const body=<ul className="note-detail">{s.body.map((text,i)=><li key={i}>{text}</li>)}</ul>;
  return <section className="notebook-section lesson-body-section" id={s.anchor ?? lessonId+"-section-"+index}>
    <h3>{s.heading}</h3>
    {path?<p className="source-page"><Link to={path}>{ref.startsWith("W")?Number(ref.slice(1))+"주차 웹 교안":ref==="NTR"?"노션 RDD 별첨":"노션 자료"} {s.webSection?s.webSection+"절":"p"+formatPages(s.source.pages)} ↗</Link></p>:<SourceLine source={s.source}/>}
    {children}
    {!s.pairs&&(ref==="FINAL19"?<details className="note-more" open={expanded||undefined}><summary>교재 예시와 상세 필기</summary>{body}</details>:body)}
    {example && <details className="final-code"><summary>교재 코드 읽기 · p{example.page}</summary><Code code={example.code}/><p>{example.note}</p></details>}
  </section>;
}

const webExamples = {
  W03:{ title:"승객 자료의 유효 표본",columns:["집단","전체","생존","나이 기록"],rows:[["A","40","20","32"],["B","60","24","50"]],
    takeaway:"생존자는 B가 더 많지만 비율은 A가 20/40 = 50%, B가 24/60 = 40%입니다. 나이 분포를 그릴 때는 두 집단을 합쳐 82명만 포함합니다." },
  W04:{ title:"블록 상한 128MiB, 복제 계수 3",columns:["파일","블록 구성(MiB)","목표 사본 수"],rows:[["128MiB","128","3"],["129MiB","128 + 1","6"],["260MiB","128 + 128 + 4","9"]],
    takeaway:"128MiB에서 1MiB가 더해지면 새 논리 블록이 하나 생깁니다. 추가 블록의 데이터 1MiB를 세 곳에 두므로 데이터 분량은 3MiB만 늘어납니다." },
  W05:{ title:"두 문장의 중간 출력 검산",columns:["키","첫 줄","둘째 줄","최종 합"],rows:[["apple","1, 1","—","2"],["banana","1","1","2"],["orange","—","1","1"]],
    takeaway:"apple은 한 줄 안에서 두 번, banana는 두 줄에 걸쳐 등장합니다. 어느 줄의 결과인지와 관계없이 같은 키로 모으면 두 단어 모두 합계가 2입니다." },
  W06:{ title:"Combiner 적용 전후 카운터",columns:["관측값","미적용","적용"],rows:[["Map output records","500","500"],["Reduce input records","500","100"],["Reduce shuffle bytes","6,000","1,800"]],
    takeaway:"맵 출력은 그대로입니다. 리듀스 입력 레코드는 400/500 = 80%, 전송 바이트는 4,200/6,000 = 70% 감소했습니다. 두 실행의 정렬한 전체 출력이 같은지도 확인합니다." },
};

export function GuidedExample({lesson}: {lesson:ChapterLesson}) {
  const id=lesson.id;
  const sample=webExamples[id as keyof typeof webExamples] ?? lateNotionExamples[id as keyof typeof lateNotionExamples];
  return <details className="chapter-practice">
    <summary>{lesson.title} · 예제와 풀이</summary>
    <section className="worked-example">
      <span className="content-label synthetic-label">{id==="NTML"?"노션 첨부자료 p37":id==="W05"?"웹 교안 과일 예시":"학습용 재구성"}</span>
      <h3>{sample.title}</h3>
      <div className="table-scroll"><table><thead><tr>{sample.columns.map(c=><th scope="col" key={c}>{c}</th>)}</tr></thead>
      <tbody>{sample.rows.map((row,i)=><tr key={i}>{row.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>
      <div className="worked-solution"><h3>풀이</h3><p>{sample.takeaway}</p></div>

    </section>
  </details>;
}
