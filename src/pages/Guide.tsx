import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { chapterLessons as lessons } from "../content/chapters";
import { sources } from "../content";
import { useStudy } from "../context";
import { Heading } from "../components/UI";

export function Guide() {
  const { profile } = useStudy();
  const next = profile.lastLessonId ?? lessons.find((l) => !profile.progress.some((p) => p.lessonId === l.id && p.completed))?.id ?? lessons[0].id;
  return <>
    <Heading eyebrow="COURSE GUIDE" title="수업 자료에서 종합 문제까지." description="A~L 12개 장에서 중간·기말 범위를 이어서 읽습니다. 같은 개념은 한곳에서 설명하고 자료별 계산과 실습을 연결했습니다." />
    <section className="panel"><h2>장별 핵심노트 출처</h2><div className="scope-list">{sources.filter((s) => s.role === "primary").map((s) => <div key={s.id}><strong>{s.filename.normalize("NFC")}</strong><p>{{os:"시스템 소프트웨어·운영체제·Linux",intro:"빅데이터 개론·5V·활용·데이터 유형",infra:"분산 환경·수집·HDFS·저장·품질·거버넌스",netflix:"분석 환경·전처리·EDA·시각화·네트워크·텍스트·추천·회귀"}[s.id]}</p></div>)}</div><p className="muted">교재 1~3장의 프로젝트 설계·성능 계산·넷플릭스 실습은 A~H의 해당 단원에서 다룹니다. 웹 교안 3~6주차와 노션의 타이타닉·머신러닝·하둡·Spark 자료는 I~L로 이어집니다. 각 단원에서 출처와 해당 범위를 확인하세요.</p></section>
    <section className="panel"><h2>학습 순서</h2><ol className="study-steps"><li><strong>강의 읽기</strong><p>수업 개념·비교·코드의 역할과 출처를 확인합니다.</p></li><li><strong>자료 해석</strong><p>표·그래프의 관찰 단위·분모·유효 N을 확인하고 풀이를 따라갑니다.</p></li><li><strong>종합 회차 연습</strong><p>1~5회차에서 문항별 답과 해설을 확인합니다.</p></li><li><strong>시험 모드 응시</strong><p>전 범위 모의고사를 60분 안에 풀고 제출 후 결과를 확인합니다.</p></li><li><strong>오답 복습</strong><p>오답의 연결 강의와 사례로 돌아가 근거를 다시 설명합니다.</p></li></ol><div className="actions"><Link className="button" to={`/lessons/${next}`}>이어서 읽기<ArrowRight size={16} /></Link><Link className="button primary" to="/cbt">종합 회차 선택</Link></div></section>
  </>;
}
