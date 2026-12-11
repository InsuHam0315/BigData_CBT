import {Link, Navigate, useLocation, useParams} from 'react-router-dom';
import {assessmentEntryPath, roundSection, type AssessmentSection} from '../assessment';
import {blueprints} from '../content';
import {FinalStart} from './FinalStudy';
import {CourseStart} from './CourseStudy';
import {QuizStart} from './QuizStart';
import {LateNotionStudy} from './LateNotionStudy';
import { finalsPrepPath } from '../content/finals-prep';

export function AssessmentEntry({section}: {section: Exclude<AssessmentSection, 'finals'>}) {
  const {roundId} = useParams();
  const {pathname, search} = useLocation();
  const target = assessmentEntryPath(section, roundId, search);
  if (pathname !== target || new URLSearchParams(search).has('scope')) return <Navigate replace to={target}/>;
  if (roundId && /^late-notion(?:-[1-3])?$/.test(roundId)) return <LateNotionStudy/>;
  if (!roundId && section === 'cbt') return <>
    <div className="notice"><Link to={finalsPrepPath}>기말고사 학습실 →</Link></div>
    <div className="notice"><Link to="/cbt/late-notion">11월 이후 노션 CBT · 종합 1~3회차 →</Link></div>
    <FinalStart/>
  </>;
  if (!roundId && section === 'mock') return <>
    <div className="notice"><Link to={finalsPrepPath}>기말고사 학습실 →</Link></div>
    <CourseStart/>
  </>;
  if (!roundId || roundSection(roundId)) return section === 'cbt' ? <FinalStart/> : <CourseStart/>;
  if (blueprints.some(round => round.id === roundId)) return <>
    <div className="notice archive-notice">이전 회차 보관함 · 이전 자료의 문제입니다. <Link to="/cbt">1~3장 CBT</Link> · <Link to="/mock">필기본 4개 모의고사</Link></div>
    <QuizStart mock={section === 'mock'}/>
  </>;
  return <div className="empty"><h1>회차를 찾을 수 없습니다.</h1><Link to={`/${section}`}>회차 목록으로</Link></div>;
}
