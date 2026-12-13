import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { BookOpen, Check, ChevronDown, CircleUserRound, ClipboardList, FlaskConical, FileText, House, Layers, Target, Timer } from "lucide-react";
import { chapterLessons as lessons, chapters as topics, chapterUnit } from "../content/chapters";
import { useStudy } from "../context";
import { finalsPrepPath } from "../content/finals-prep";
import { isWebFinalsQuestion, webFinalsPath } from "../content/web-finals";
type Item = { label: string; to: string; completed?: boolean };
function current(to: string, path: string, search: string) {
  const [target, query = ""] = to.split("?");
  if (target === webFinalsPath) return path === target || path.startsWith(target + "/");
  if (target === "/lessons") {
    if(path!=="/lessons" && path!=="/notebook")return false;
    const params=new URLSearchParams(search);
    return !params.has('topic') && (params.get('view')==='summary')===!!query;
  }
  if (target.startsWith("/lessons/chapter/") && path.startsWith("/notebook/"))
    return path.split("/")[2]===target.split("/")[3];
  if(target.startsWith('/lessons/chapter/')){
    const legacy=chapterUnit(path.split("/")[2]);
    const topic=legacy?.chapter??(path==='/lessons'?new URLSearchParams(search).get('topic'):null);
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
  const groups = [
    { id: "home", label: "홈", path: "/", Icon: House, items: [] },
    { id: "lessons", label: "장별 핵심노트", path: "/lessons", Icon: BookOpen, items: [
      {label: "전 범위 목차", to: "/lessons"},
      ...topics.map(t=>({label:`${t.id} · ${t.title}`,to:`/lessons/chapter/${t.id}`,completed:lessons.filter(l=>l.chapter===t.id).every(l=>completed(l.id))})),
      {label:"모든 장 Summary",to:"/lessons?view=summary"},
    ] },
    { id: "handouts", label: "수업 필기자료", path: "/handouts", Icon: FileText, items: [] },
    { id: "cbt", label: "CBT", path: "/cbt", Icon: FlaskConical, items: [{ label: "기말고사 CBT", to: webFinalsPath }] },
    { id: "mock", label: "모의고사", path: "/mock", Icon: Timer, items: [] },
    { id: "wrong", label: "오답노트", path: "/wrong", Icon: ClipboardList, items: [{label: "복습할 오답", to: "/wrong"}, {label: "모든 오답", to: "/wrong?view=all"}, {label: "해결한 오답", to: "/wrong?view=resolved"}, {label: "반복해서 틀린 문제", to: "/wrong?view=repeat"}, {label: "오답 다시 풀기", to: "/practice?wrong=1"}] },
    { id: "records", label: "학습기록", path: "/records", Icon: Layers, items: [{label: "기록 개요", to: "/records"}, {label: "단원별 진도", to: "/records?view=progress"}, {label: "응시 이력·점수", to: "/records?view=attempts"}, {label: "취약점 분석", to: "/records?view=weakness"}, {label: "내 북마크", to: "/records?view=bookmarks"}] },
    { id: "review", label: "시험 범위·복습", path: "/guide", Icon: Target, items: [
      {label:"전체 학습 안내",to:"/guide"}, {label:"장별 학습 안내",to:"/guide/chapters"},
      {label:"전 범위 시험 직전 정리",to:"/review"}
    ] },
    { id: "account", label: "계정·백업", path: "/account", Icon: CircleUserRound, items: [{label: "로컬 로그인·프로필", to: "/account"}, {label: "로컬 회원가입", to: "/account?view=register"}, {label: "학습 기록 백업·복원", to: "/account?view=backup"}] },
  ];
  const path = location.pathname;
  const active = path.startsWith("/lessons") ? "lessons"
    : /^\/notebook\/[a-z]/.test(path) ? "handouts"
    : path.startsWith("/notebook") || path.startsWith("/reading") || path.startsWith("/figures") ? "lessons"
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
  const renderItem = (item: Item) => {
    const selected = current(item.to, path, location.search) ||
      (item.to === webFinalsPath && path === "/quiz" && isWebFinalsQuestion(profile.draft?.questionIds[0] ?? ""));
    return <Link key={item.to} to={item.to} className={`nav-child ${selected ? "active" : ""}`} aria-current={selected ? "page" : undefined}>
      <span>{item.label}</span>{item.completed && <Check size={13} aria-label="읽기 완료" />}
    </Link>;
  };
  return <nav className="sidebar-nav" aria-label="주요 메뉴">
    {groups.map(({id, label, path, Icon, items}) => <div className={`nav-group ${active === id ? "current-group" : ""}`} key={id}>
      <div className="nav-heading">
        <Link className={`nav-parent ${active === id ? "active" : ""}`} to={path} aria-current={!items.length && active === id ? "page" : undefined} onClick={() => setOpen((p) => ({...p, [id]: true}))}><Icon size={19} /><span>{label}</span>{id === "wrong" && profile.wrongNotes.some((w) => !w.resolved) && <span className="nav-count">{profile.wrongNotes.filter((w) => !w.resolved).length}</span>}</Link>
        {items.length > 0 && <button className="nav-toggle" aria-label={`${label} 세부 페이지 ${open[id] ? "접기" : "펼치기"}`} aria-expanded={!!open[id]} aria-controls={`nav-${id}`} onClick={() => setOpen((p) => ({...p, [id]: !p[id]}))}><ChevronDown size={17} /></button>}
      </div>
      {items.length > 0 && <div className="nav-children" id={`nav-${id}`} hidden={!open[id]}>
        {items.map(renderItem)}
      </div>}
    </div>)}
  </nav>;
}
