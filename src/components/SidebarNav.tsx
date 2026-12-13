import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { BookOpen, ChartNoAxesCombined, Check, ChevronDown, CircleUserRound, ClipboardList, FlaskConical, FileText, House, Layers, Target, Timer } from "lucide-react";
import { lessons, topics, finalLessons, lateNotionUnits } from "../content";
import { useStudy } from "../context";
import { assessmentCatalog } from "../catalog";
import handouts from "../content/handouts.json";
import { webWeek03Path } from "../content/web-week03";
import { webWeek04Path } from "../content/web-week04";
import { webWeek05Path } from "../content/web-week05";
import { webWeek06Path } from "../content/web-week06";
import { finalsPrepPath, finalsPrepLessons } from "../content/finals-prep";
import figures from '../content/source-figures.json';

type Item = { label: string; to: string; completed?: boolean };
function current(to: string, path: string, search: string) {
  const [target, query = ""] = to.split("?");
  if (target === "/reading" || target.startsWith("/notebook/") || target.startsWith("/handouts/")) return target === path;
  if(target.startsWith('/lessons/chapter/')){
    const legacy=lessons.find(l=>path===`/lessons/${l.id}`);
    const topic=legacy?.topic??(path==='/lessons'?new URLSearchParams(search).get('topic'):null);
    return target===(topic?`/lessons/chapter/${topic}`:path);
  }
  if (target !== path) return false;
  const actual = new URLSearchParams(search), expected = new URLSearchParams(query);
  return [...actual].every(([k, v]) => expected.get(k) === v) && [...expected].every(([k, v]) => actual.get(k) === v);
}

export function SidebarNav() {
  const location = useLocation();
  const { profile } = useStudy();
  const completed = (id: string) => profile.progress.some(p => p.lessonId === id && p.completed);
  const assessment = (section: "cbt" | "mock") => {
    const {whole, groups} = assessmentCatalog(section);
    return [
      {label: "전체 회차 보기", to: "/" + section}, ...whole,
      ...(section === "cbt" ? [{label: "노션 CBT 전체", to: "/cbt/late-notion"}] : []),
      ...groups.flatMap(group => group.items),
    ];
  };
  const groups = [
    { id: "home", label: "홈", path: "/", Icon: House, items: [{label: "학습 대시보드", to: "/"}, {label: "기말고사 학습실", to: finalsPrepPath}] },
    { id: "lessons", label: "장별 강의", path: "/lessons?view=chapters", Icon: BookOpen, items: [
      {label: "A~H 장별 강의 전체", to: "/lessons?view=chapters"},
      ...topics.map(t=>({label:`${t.id} · ${t.title}`,to:`/lessons/chapter/${t.id}`,completed:lessons.filter(l=>l.topic===t.id).every(l=>completed(l.id))})),
      {label: "1~3장 보충 강의 전체", to: "/lessons"},
      ...finalLessons.map(l=>({label:l.title,to:`/lessons/${l.id}`,completed:completed(l.id)})),
    ] },
    { id: "handouts", label: "수업 필기자료", path: "/handouts", Icon: FileText, items: [
      {label: "수업 필기자료실", to: "/handouts"},
      ...[webWeek03Path,webWeek04Path,webWeek05Path,webWeek06Path].map((to,i)=>({label:`${i+3}주차 웹 교안`,to,completed:completed(finalsPrepLessons[i].id)})),
      {label:"노션 강의자료 전체",to:"/handouts/late-notion"},
      ...lateNotionUnits.map(unit=>({label:unit.title,to:`/handouts/late-notion/${unit.id}`,completed:completed(unit.id)})),
      ...handouts.map(d=>({label:`PDF ${d.number} · ${d.title}`,to:`/handouts/${d.id}`}))
    ] },
    { id: "notebook", label: "필기용 핵심노트", path: "/notebook", Icon: BookOpen, items: [{label: "PDF 전체 필기", to: "/notebook"}, ...handouts.map(d=>({label:`${d.number}. ${d.title}`,to:`/notebook/${d.id}`})), {label:"모든 장 Summary",to:"/notebook?view=summary"}] },
    { id: "figures", label: "차트·자료 해석", path: "/figures", Icon: ChartNoAxesCombined, items: [{label:"자료 해석 사례 39개", to:"/reading"},{label:"원본 차트·그림 25개",to:"/figures"},...figures.map(f=>({label:f.title,to:`/figures/${f.id}`}))] },
    { id: "cbt", label: "CBT", path: "/cbt", Icon: FlaskConical, items: assessment("cbt") },
    { id: "mock", label: "모의고사", path: "/mock", Icon: Timer, items: assessment("mock") },
    { id: "wrong", label: "오답노트", path: "/wrong", Icon: ClipboardList, items: [{label: "복습할 오답", to: "/wrong"}, {label: "모든 오답", to: "/wrong?view=all"}, {label: "해결한 오답", to: "/wrong?view=resolved"}, {label: "반복해서 틀린 문제", to: "/wrong?view=repeat"}, {label: "오답 다시 풀기", to: "/practice?wrong=1"}] },
    { id: "records", label: "학습기록", path: "/records", Icon: Layers, items: [{label: "기록 개요", to: "/records"}, {label: "강의별 진도", to: "/records?view=progress"}, {label: "응시 이력·점수", to: "/records?view=attempts"}, {label: "취약점 분석", to: "/records?view=weakness"}, {label: "내 북마크", to: "/records?view=bookmarks"}] },
    { id: "review", label: "시험 범위·복습", path: "/guide", Icon: Target, items: [
      {label:"전체 학습 안내",to:"/guide"}, {label:"장별 강의 안내",to:"/guide/chapters"},
      {label:"A~H 시험 직전 정리",to:"/review"}, {label:"자료 해석 체크리스트",to:"/review?view=checklist"}
    ] },
    { id: "account", label: "계정·백업", path: "/account", Icon: CircleUserRound, items: [{label: "로컬 로그인·프로필", to: "/account"}, {label: "로컬 회원가입", to: "/account?view=register"}, {label: "학습 기록 백업·복원", to: "/account?view=backup"}] },
  ];
  const path = location.pathname;
  const active = path.startsWith("/lessons") ? "lessons"
    : path.startsWith("/reading") ? "figures"
    : path.startsWith("/review") ? "review"
    : path.startsWith(finalsPrepPath + "/") ? (path.endsWith("-mock") ? "mock" : "cbt")
    : path === "/quiz" ? (profile.draft?.mode === "exam" ? "mock" : "cbt")
    : path.startsWith("/results") ? "records"
    : path === "/practice" ? (location.search.includes("wrong=1") ? "wrong" : "cbt")
    : groups.find(g => g.path !== "/" && path.startsWith(g.path))?.id ?? "home";
  const [open, setOpen] = useState<Record<string, boolean>>({[active]: true});
  useEffect(() => { setOpen({[active]: true}); }, [active, location.pathname, location.search]);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const child = document.querySelector('.sidebar-nav a[aria-current="page"]');
      const group = child?.closest('.nav-group');
      const parent = group?.querySelector('.nav-parent');
      const target = parent?.getAttribute('href') === child?.getAttribute('href')
        ? group?.querySelector('.nav-heading') : child;
      target?.scrollIntoView({block: "nearest"});
    });
    return () => cancelAnimationFrame(frame);
  }, [location.pathname, location.search]);
  const renderItem = (item: Item) => <Link key={item.to} to={item.to} className={`nav-child ${current(item.to, location.pathname, location.search) ? "active" : ""}`} aria-current={current(item.to, location.pathname, location.search) ? "page" : undefined}>
    <span>{item.label}</span>{item.completed && <Check size={13} aria-label="읽기 완료" />}
  </Link>;
  return <nav className="sidebar-nav" aria-label="주요 메뉴">
    {groups.map(({id, label, path, Icon, items}) => <div className={`nav-group ${active === id ? "current-group" : ""}`} key={id}>
      <div className="nav-heading">
        <Link className={`nav-parent ${active === id ? "active" : ""}`} to={path} onClick={() => setOpen((p) => ({...p, [id]: true}))}><Icon size={19} /><span>{label}</span>{id === "wrong" && profile.wrongNotes.some((w) => !w.resolved) && <span className="nav-count">{profile.wrongNotes.filter((w) => !w.resolved).length}</span>}</Link>
        <button className="nav-toggle" aria-label={`${label} 세부 페이지 ${open[id] ? "접기" : "펼치기"}`} aria-expanded={!!open[id]} aria-controls={`nav-${id}`} onClick={() => setOpen((p) => ({...p, [id]: !p[id]}))}><ChevronDown size={17} /></button>
      </div>
      <div className="nav-children" id={`nav-${id}`} hidden={!open[id]}>
        {items.map(renderItem)}
      </div>
    </div>)}
  </nav>;
}
