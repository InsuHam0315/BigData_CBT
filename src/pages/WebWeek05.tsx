import { ArrowLeft, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { ChapterSummary } from "../components/ChapterSummary";
import { Code } from "../components/Materials";
import { BookmarkButton, Heading } from "../components/UI";
import { finalsPrepPath, finalsWeek05Id } from "../content/finals-prep";
import { webWeek05Path, week05Notes, week05Summary } from "../content/web-week05";
import { useStudy } from "../context";
import { readLesson } from "../storage";
import "./WebWeek03.css";

const shuffleFigure = `${import.meta.env.BASE_URL}figures/web-week05/shuffle-sort.png`;

const examples = {
  map: `# wordcount_mapper.py
import re
import sys

for line in sys.stdin:
    for word in re.findall(r"[a-z]+", line.lower()):
        print(word, 1, sep="\\t")`,
  reduce: `# wordcount_reducer.py · 키로 정렬된 입력
import sys

previous, total = None, 0
for line in sys.stdin:
    key, value = line.rstrip("\\n").split("\\t", 1)
    if previous is not None and key != previous:
        print(previous, total, sep="\\t")
        total = 0
    previous = key
    total += int(value)
if previous is not None:
    print(previous, total, sep="\\t")`,
  local: `python3 wordcount_mapper.py < fruit.txt | cat -T
python3 wordcount_mapper.py < fruit.txt | sort | python3 wordcount_reducer.py`,
  streaming: `hdfs dfs -mkdir -p /user/hadoop/week05/input
hdfs dfs -put fruit.txt /user/hadoop/week05/input/fruit.txt
bash run_wordcount.sh /user/hadoop/week05/input/fruit.txt /user/hadoop/week05/output-fruit-01
hdfs dfs -cat '/user/hadoop/week05/output-fruit-01/part-*'`,
  timing: `# 새 로컬 파일과 새 HDFS 출력 경로를 사용하는 첫 실행 예시
python3 generate_sentences.py --lines 10000 --output wc-input-10000.txt
wc -l wc-input-10000.txt
wc -c wc-input-10000.txt
input=/user/hadoop/week05/input/wc-input-10000.txt
hdfs dfs -put wc-input-10000.txt "$input"
hdfs dfs -cat "$input" | wc -l
time -p bash run_wordcount.sh "$input" /user/hadoop/week05/output-10000-01`,
};

export function WebWeek05Link() {
  return <section className="panel handouts-announcement">
    <div><h2>5주차 웹 교안 · Hadoop Streaming WordCount</h2><p>Map·Shuffle·Sort·Reduce, HDFS 출력 확인, 입력 규모별 벤치마크</p></div>
    <Link className="button primary" to={webWeek05Path}><FileText size={16}/>5주차 필기 보기</Link>
  </section>;
}

export function WebWeek05() {
  const { profile, session, run } = useStudy();
  const done = profile.progress.some(entry => entry.lessonId === finalsWeek05Id && entry.completed);

  return <div className="web-week03">
    <Link className="back-link" to="/handouts"><ArrowLeft size={15}/>수업 필기자료실</Link>
    <Heading eyebrow="5주차 웹 교안" title="Hadoop Streaming으로 WordCount 실행"
      description="과일 예제로 중간 출력을 추적하고, 로컬과 분산 결과를 비교한 뒤 입력 규모별 시간을 측정합니다."/>
    <p className="source-page">웹 본문·캡처와 다운로드 PDF 2–10쪽을 대조했습니다.</p>
    <div className="actions">
      <Link className="button" to={finalsPrepPath}>기말고사 학습실</Link>
      <Link className="button" to="/handouts/late-notion/NTML">5주차 노션 첨부 · 빅데이터 분석과 머신러닝</Link>
      <BookmarkButton targetId={finalsWeek05Id} kind="lesson"/>
      <button type="button" onClick={() => void run(readLesson(session.userId, finalsWeek05Id, !done))}>{done ? "읽기 완료 해제" : "읽기 완료"}</button>
    </div>
    <article className="panel late-notion-note">
      {week05Notes.map(note => <section className="week03-section" key={note.id} id={note.id}>
        <ChapterSummary title={note.title} items={note.points.map(([term, meaning]) => ({term, meaning}))}/>
        <p className="source-page">PDF {note.pages}쪽</p>
        {note.id === "map" && <div className="table-scroll"><table>
          <caption>예제 입력 두 줄의 Mapper 출력과 최종 집계</caption>
          <thead><tr><th scope="col">단계</th><th scope="col">키·값의 순서</th></tr></thead>
          <tbody>
            <tr><th scope="row">Mapper</th><td>apple 1 → banana 1 → apple 1 → banana 1 → orange 1</td></tr>
            <tr><th scope="row">Sort</th><td>apple 1 → apple 1 → banana 1 → banana 1 → orange 1</td></tr>
            <tr><th scope="row">Reducer</th><td>apple 2 → banana 2 → orange 1</td></tr>
          </tbody>
        </table></div>}
        {note.id === "shuffle" && <div className="week03-example"><figure>
          <a href={shuffleFigure} target="_blank" rel="noreferrer" aria-label="Shuffle·Sort 원본 도식 확대">
            <img src={shuffleFigure} loading="lazy" alt="두 Mapper의 중간 결과가 키별 분배·전송·정렬을 거쳐 Reducer로 모이는 흐름"/>
          </a>
          <figcaption>웹 2.2 원본 도식. 두 Mapper는 설명용 가정이며, 실제 Mapper 수는 입력 분할에 따릅니다.</figcaption>
        </figure></div>}
        {note.id === "timing" && <div className="table-scroll"><table>
          <caption>벤치마크 기록표 · 바이트와 시간은 직접 측정</caption>
          <thead><tr><th scope="col">입력 행</th><th scope="col">로컬 바이트</th><th scope="col">HDFS 출력 폴더 이름</th><th scope="col">real (초)</th><th scope="col">YARN 상태</th></tr></thead>
          <tbody>{[10000, 100000, 1000000].map(lines => <tr key={lines}>
            <th scope="row">{lines.toLocaleString("ko-KR")}</th><td>직접 측정</td><td>output-{lines}-01</td><td>직접 측정</td><td>직접 확인</td>
          </tr>)}</tbody>
        </table></div>}
        {note.id in examples && <details className="week03-code">
          <summary>{note.id === "map" || note.id === "reduce" ? "Python 코드 예시" : "실습 명령 예시"}</summary>
          <Code code={examples[note.id as keyof typeof examples]}/>
        </details>}
      </section>)}
      <ChapterSummary items={week05Summary}/>
      <div className="actions">
        <Link className="button primary" to={`${finalsPrepPath}/weeks03-05-practice`}>3~5주차 종합 CBT 풀기</Link>
        {profile.draft && <Link className="button" to="/quiz">이어서 풀기</Link>}
      </div>
    </article>
  </div>;
}
