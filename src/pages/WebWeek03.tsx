import { FileText, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { ChapterSummary } from "../components/ChapterSummary";
import { Code } from "../components/Materials";
import { BookmarkButton, Heading } from "../components/UI";
import { webWeek03Path, week03Appendix, week03Checks, week03Lessons, week03Summary } from "../content/web-week03";
import { finalsPrepPath, finalsWeek03Id } from "../content/finals-prep";
import { useStudy } from "../context";
import { readLesson } from "../storage";
import "./WebWeek03.css";

const figure = `${import.meta.env.BASE_URL}figures/web-week03/titanic-eda.png`;

const titanicTable = [
  ["여성 1등급", 94, 91], ["여성 2등급", 76, 70], ["여성 3등급", 144, 72],
  ["남성 1등급", 122, 45], ["남성 2등급", 108, 17], ["남성 3등급", 347, 47],
  ["전체", 891, 342],
] as const;

export function WebWeek03Link() {
  return <section className="panel handouts-announcement">
    <div><h2>3주차 웹 교안 · 넷플릭스와 타이타닉 EDA</h2>
      <p>데이터 수집부터 집단별 분모·차트 해석까지</p>
    </div>
    <Link className="button primary" to={webWeek03Path}><FileText size={16}/>3주차 필기 보기</Link>
  </section>;
}

function TitanicExample() {
  return <section className="week03-example">
    <h2>타이타닉 실습 · 집계부터 차트 읽기까지</h2>
    <details className="week03-code">
      <summary>Python 집계 코드</summary>
      <Code code={`import pandas as pd

train = pd.read_csv("data/train.csv")
test = pd.read_csv("data/test.csv")
print(train.shape, test.shape)
print(train.isna().sum().sort_values(ascending=False))

rates = (
    train.groupby(["Sex", "Pclass"])["Survived"]
    .agg(passengers="size", survivors="sum", survival_rate="mean")
)
family_size = train["SibSp"] + train["Parch"] + 1
print(rates)
print(family_size.value_counts().sort_index())`}/>
    </details>
    <div className="table-scroll">
      <table>
        <caption>수업용 train.csv의 성별·등급별 실제 집계</caption>
        <thead><tr><th scope="col">집단</th><th scope="col">인원</th><th scope="col">생존자</th><th scope="col">집단 생존율</th></tr></thead>
        <tbody>{titanicTable.map(([group, n, survivors]) =>
          <tr key={group}><th scope="row">{group}</th><td>{n}</td><td>{survivors}</td><td>{(survivors / n * 100).toFixed(1)}%</td></tr>)}</tbody>
      </table>
    </div>
    <figure>
      <a href={figure} target="_blank" rel="noreferrer" aria-label="타이타닉 EDA 차트 확대">
        <img src={figure} alt="생존 342명·비생존 549명, 성별·등급별 생존율, 나이 기록 714명의 분포, 등급별 요금 박스플롯" loading="lazy"/>
      </a>
      <figcaption>PDF 20쪽 그림 3-15의 네 가지 지표를 수업용 CSV로 다시 그렸습니다.</figcaption>
    </figure>
    <dl className="week03-chart-guide">
      <div><dt>생존 여부별 인원</dt><dd>세로축은 명수다. 분모는 전체 891명이다.</dd></div>
      <div><dt>성별·등급별 생존율</dt><dd>막대마다 분모가 다르다. 예를 들어 여성 1등급은 94명이 분모다.</dd></div>
      <div><dt>나이 히스토그램</dt><dd>나이가 있는 714명만 포함한다. 결측 177명은 평균 나이로 채우지 않았다.</dd></div>
      <div><dt>등급별 요금 박스플롯</dt><dd>상자의 중앙선과 폭으로 중앙값과 사분위 범위를 비교한다. 수염 밖 점은 표시에서만 생략했다.</dd></div>
    </dl>
  </section>;
}

export function WebWeek03() {
  const { profile, session, run } = useStudy();
  const done = profile.progress.some(entry => entry.lessonId === finalsWeek03Id && entry.completed);
  return <div className="web-week03">
    <Link className="back-link" to="/handouts"><ArrowLeft size={15}/>수업 필기자료실</Link>
    <Heading eyebrow="3주차 웹 교안" title="넷플릭스 카탈로그와 타이타닉 승객 EDA"
      description="먼저 한 행의 의미를 확인하고, 질문에 맞는 분모로 집계한 뒤 차트에서 확인한 사실과 해석의 한계를 적습니다."/>
    <p className="source-page">기준 자료 · 웹사이트-week-03.pdf 1–23쪽 · 웹 본문 3.2–3.4와 캡처 대조</p>
    <div className="actions">
      <Link className="button" to={finalsPrepPath}>기말고사 학습실</Link>
      <BookmarkButton targetId={finalsWeek03Id} kind="lesson"/>
      <button onClick={() => void run(readLesson(session.userId, finalsWeek03Id, !done))}>{done ? "읽기 완료 해제" : "읽기 완료"}</button>
    </div>
    <article className="panel">
      {week03Lessons.map(lesson => <section className="week03-section" key={lesson.title}>
        <ChapterSummary title={lesson.title} items={lesson.points.map(([term, meaning]) => ({term, meaning}))}/>
        <p className="source-page">PDF {lesson.pages}</p>
      </section>)}
      <TitanicExample/>
      <ChapterSummary items={week03Summary}/>
      <section className="week03-section">
        <h2>개념 확인</h2>
        {week03Checks.map(([question, answer]) => <details key={question}>
          <summary>{question}</summary><p>{answer}</p>
        </details>)}
      </section>
      <section className="week03-section">
        <details>
          <summary>별첨 · 넷플릭스 심화 참고자료</summary>
          <div className="table-scroll"><table>
            <thead><tr><th scope="col">PDF</th><th scope="col">주제</th><th scope="col">복습할 내용</th></tr></thead>
            <tbody>{week03Appendix.map(([pages, title, tip]) =>
              <tr key={pages}><th scope="row">{pages}</th><td>{title}</td><td>{tip}</td></tr>)}</tbody>
          </table></div>
        </details>
      </section>
      <div className="actions">
        <Link className="button primary" to={`${finalsPrepPath}/week03-practice`}>3주차 CBT 풀기</Link>
        {profile.draft && <Link className="button" to="/quiz">이어서 풀기</Link>}
        <Link className="button" to="/notebook/netflix">넷플릭스 필기 더 보기</Link>
        <Link className="button" to="/handouts/late-notion/NT5">타이타닉 노션 필기</Link>
      </div>
    </article>
  </div>;
}
