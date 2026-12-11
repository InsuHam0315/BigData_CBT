import { ArrowLeft, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { ChapterSummary } from "../components/ChapterSummary";
import { Code } from "../components/Materials";
import { BookmarkButton, Heading } from "../components/UI";
import { finalsPrepPath, finalsWeek04Id } from "../content/finals-prep";
import { webWeek04Path, week04Notes, week04Summary } from "../content/web-week04";
import { useStudy } from "../context";
import { readLesson } from "../storage";
import "./WebWeek03.css";

const figures = {
  architecture: ["그림 4-1 · HDFS 클러스터", "NameNode에는 메타데이터 요청, DataNode에는 실제 블록 입출력. DataNode는 NameNode로 하트비트와 블록 목록을 보낸다.", 3],
  rack: ["그림 4-3 · 랙 인식 배치", "로컬 랙 A의 노드 한 곳에서 원격 랙 B로 한 번 전송하고, 랙 B 안의 두 노드에 사본을 둔다.", 5],
  write: ["그림 4-4 · HDFS 쓰기와 ACK", "블록 패킷은 클라이언트에서 DN1·DN2·DN3 방향으로, ACK는 역순으로 간다.", 6],
} as const;

function Figure({id}: {id: keyof typeof figures}) {
  const [title, note, page] = figures[id];
  const url = `${import.meta.env.BASE_URL}figures/web-week04/${id}.png`;
  return <figure>
    <a href={url} target="_blank" rel="noreferrer" aria-label={`${title} 확대`}><img src={url} alt={title} loading="lazy"/></a>
    <figcaption><strong>{title} · PDF p{page}</strong><p>{note}</p></figcaption>
  </figure>;
}

function StudyTable({title, headers, rows}: {title:string; headers:string[]; rows:string[][]}) {
  return <div className="table-scroll"><table>
    <caption>{title}</caption>
    <thead><tr>{headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
    <tbody>{rows.map(([name, ...cells]) => <tr key={name}><th scope="row">{name}</th>
      {cells.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
  </table></div>;
}

export function WebWeek04Link() {
  return <section className="panel handouts-announcement">
    <div><h2>4주차 웹 교안 · Hadoop과 HDFS</h2><p>역할 분리, 복제와 장애 대응, Hyper‑V 실습</p></div>
    <Link className="button primary" to={webWeek04Path}><FileText size={16}/>4주차 필기 보기</Link>
  </section>;
}

export function WebWeek04() {
  const { profile, session, run } = useStudy();
  const done = profile.progress.some(entry => entry.lessonId === finalsWeek04Id && entry.completed);
  return <div className="web-week03">
    <Link className="back-link" to="/handouts"><ArrowLeft size={15}/>수업 필기자료실</Link>
    <Heading eyebrow="4주차 웹 교안" title="하둡의 원리와 분산 파일시스템 실습환경"
      description="저장·자원·계산을 구분하고, 어떤 장애에 어떤 설계가 필요한지 판단합니다."/>
    <p className="source-page">웹 본문·캡처 2.1–3.5 기준 · PDF 15쪽 대조</p>
    <div className="actions">
      <Link className="button" to={finalsPrepPath}>기말고사 학습실</Link>
      <BookmarkButton targetId={finalsWeek04Id} kind="lesson"/>
      <button onClick={() => void run(readLesson(session.userId, finalsWeek04Id, !done))}>{done ? "읽기 완료 해제" : "읽기 완료"}</button>
    </div>
    <article className="panel late-notion-note">
      <div className="notice">웹 교안 실습은 Hyper‑V VM 3대에 컨테이너를 하나씩 두고 복제 계수 3을 검증합니다. 다운로드 PDF의 단일 호스트 Compose 실습은 복제 계수 1을 예시로 사용합니다. 블록 계산도 웹 교안의 수정된 설명을 적용했습니다.</div>
      {week04Notes.map(note => <section key={note.id} className="week03-section" id={note.id}>
        <ChapterSummary title={note.title} items={note.points.map(([term, meaning]) => ({term, meaning}))}/>
        {note.id === "ecosystem" && <StudyTable title="YARN 작업 실행 순서" headers={["순서","구성요소","역할"]} rows={[
          ["1","클라이언트 → ResourceManager","작업 제출과 첫 컨테이너 할당"],
          ["2","NodeManager → ApplicationMaster","첫 컨테이너에서 작업별 조정자 시작"],
          ["3","ApplicationMaster → ResourceManager","실행할 태스크의 추가 자원 요청"],
          ["4","NodeManager와 작업 컨테이너","태스크가 HDFS의 블록을 읽고 결과를 저장"],
        ]}/>}
        {note.id === "architecture" && <div className="week03-example"><Figure id="architecture"/>
          <StudyTable title="웹 교안의 HDFS 포트 예시" headers={["역할","포트"]} rows={[
            ["NameNode RPC","8020"],["NameNode 웹 UI","9870"],["SecondaryNameNode 웹 UI","9868"],
            ["DataNode 블록 전송","9866"],["DataNode 웹 UI","9864"],["DataNode IPC","9867"],
          ]}/></div>}
        {note.id === "blocks" && <div className="week03-example">
          <StudyTable title="10GiB 단일 파일, 복제 계수 3에서의 이론 계산" headers={["블록 크기","논리 블록","총 사본"]} rows={[
            ["64MiB","160","480"],["128MiB","80","240"],["256MiB","40","120"],["512MiB","20","60"],
          ]}/>
          <p>10GiB = 10,240MiB. 128MiB로 나누면 80블록이고 3개씩 보관하면 사본 240개다. 입력이 260MiB라면 올림해서 3블록이며 마지막 블록은 4MiB다.</p>
          <Figure id="rack"/><Figure id="write"/>
        </div>}
        {note.id === "availability" && <StudyTable title="문제에 맞는 해결 방법" headers={["상황","대응","확인할 한계"]} rows={[
          ["DataNode 한 대 중단","블록 복제·재복제","모든 사본의 공통 장애 영역과 삭제 복구 정책"],
          ["NameNode 서비스 중단","Active/Standby HA","승계와 이전 Active 차단"],
          ["네임스페이스 과대화","Federation·독립 블록 풀","개별 네임스페이스의 HA 구성"],
        ]}/>}
        {note.id === "lab" && <details className="week03-code">
          <summary>Hyper‑V 실습 확인 명령과 읽는 법</summary>
          <Code code={`docker compose exec -u hadoop hadoop jps
docker compose exec -u hadoop hadoop hdfs dfsadmin -report
docker compose exec -u hadoop hadoop yarn node -list -states RUNNING
docker compose exec -u hadoop hadoop hdfs getconf -confKey fs.defaultFS
docker compose exec -u hadoop hadoop hdfs getconf -confKey dfs.replication
docker compose exec -u hadoop hadoop bash /opt/hadoop/lab/scripts/verify-cluster.sh`}/>
          <p>DataNode 3개와 NodeManager 3개는 서로 다른 지표다. 파일별 복제 목표와 실제 위치를 확인하고, Streaming 작업 ID·완료 상태·출력을 남긴다.</p>
        </details>}
      </section>)}
      <ChapterSummary items={week04Summary}/>
      <div className="actions">
        <Link className="button primary" to={`${finalsPrepPath}/weeks03-04-practice`}>3·4주차 종합 CBT 풀기</Link>
        {profile.draft && <Link className="button" to="/quiz">이어서 풀기</Link>}
        <Link className="button" to="/handouts/late-notion/NTH">노션 Docker 실습 참고</Link>
      </div>
    </article>
  </div>;
}
