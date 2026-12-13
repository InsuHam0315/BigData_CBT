import {Link, Navigate, useLocation, useParams} from 'react-router-dom';
import {assessmentEntryPath, roundSection, type AssessmentSection} from '../assessment';
import {comprehensiveBlueprints} from '../content';
import {FinalStart} from './FinalStudy';
import {CourseStart} from './CourseStudy';
import {LateNotionStudy} from './LateNotionStudy';
import { FinalsPrep } from './FinalsPrep';
import { assessmentCatalog } from '../catalog';
import { Heading } from '../components/UI';
import { AssessmentScope } from '../components/AssessmentScope';
import { useStudy } from '../context';
import { webFinalsPath } from '../content/web-finals';

function Catalog({section}: {section: "cbt" | "mock"}) {
  const { profile } = useStudy();
  const { search } = useLocation();
  const {whole, groups} = assessmentCatalog(section);
  const practice = section === "cbt";
  return <>
    <Heading eyebrow="기말고사 대비" title={practice ? "CBT" : "모의고사"}
      description={practice ? "시간 제한 없이 풀고 문제마다 정답과 해설을 확인하세요." : "제한 시간 안에 풀고 제출하면 점수와 오답이 기록됩니다."}/>
    {profile.draft && <div className="notice">{profile.draft.title} 풀이 중 · <Link to="/quiz">이어서 풀기 →</Link></div>}
    {practice && <section className="panel catalog-section">
      <h2>기말고사 CBT</h2>
      <p>웹사이트 1~6주차 · 20문항씩 3회차</p>
      <Link className="button primary" to={webFinalsPath}>기말고사 CBT 회차 선택 →</Link>
    </section>}
    <section className="panel catalog-section whole-catalog">
      <h2>전 범위 종합 {practice ? "CBT" : "모의고사"} · {whole.length}회</h2>
      <p>{whole[0].description} CBT와 모의고사 10회에 같은 문항은 없습니다.</p>
      <div className="whole-links">{whole.map(round => {
        const last = profile.attempts.filter(a => a.title === round.title ||
          (round.number === 1 && a.title === round.title.replace(" 1회차", "")))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
        return <Link className="button" to={round.to} key={round.id}>
          <strong>{round.number}회차</strong>
          <span>4지선다 {round.defaultCount}문항</span>
          <small>{practice ? "시간 제한 없음" : round.defaultMinutes + "분"}</small>
          <small>{last ? `최근 ${last.score}점` : "미응시"}</small>
        </Link>;
      })}</div>
    </section>
    <details className="panel source-review" open={new URLSearchParams(search).get("review") === "1"}>
      <summary>자료별 복습 <span>{groups.map(g => g.title).join(" · ")}</span></summary>
      {groups.map(group => <section key={group.title} className="catalog-section">
        <div className="section-title"><h2>{group.title}</h2>
          {group.title === "노션 강의자료" && <Link to="/cbt/late-notion">노션 CBT 전체 →</Link>}
        </div>
        {group.title === "수업 필기본 4개" && <p className="course-concept-notice">개념 이해·적용 개정판 · 필기본의 표와 원본 차트를 보고 조건을 해석합니다.</p>}
        <div className="catalog-links">{group.items.map(item =>
          <Link className="button" to={item.to} key={item.to}>{item.label} <small>{item.count}문항</small></Link>
        )}</div>
        {group.items[0].to.endsWith(practice ? "/final-1" : "/course-1") && <AssessmentScope section={section}/>}
      </section>)}
    </details>
  </>;
}

export function AssessmentEntry({section}: {section: Exclude<AssessmentSection, 'finals'>}) {
  const {roundId} = useParams();
  const {pathname, search} = useLocation();
  const target = assessmentEntryPath(section, roundId, search);
  if (pathname !== target || new URLSearchParams(search).has('scope')) return <Navigate replace to={target}/>;
  if (!roundId) return <Catalog section={section}/>;
  if (comprehensiveBlueprints.some(b => b.id === roundId)) return <FinalsPrep/>;
  if (/^late-notion(?:-[1-4])?$/.test(roundId)) return <LateNotionStudy/>;
  if (roundSection(roundId)) return section === 'cbt' ? <FinalStart/> : <CourseStart/>;
  return <div className="empty"><h1>회차를 찾을 수 없습니다.</h1><Link to={`/${section}`}>회차 목록으로</Link></div>;
}
