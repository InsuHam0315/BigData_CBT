import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import { caseMap, questionMap, allQuestions as questions, reviewQuestions, allTopics as topics } from "../content";
import { chapterLessons, chapters, unitForQuestion } from "../content/chapters";
import { useStudy } from "../context";
import { newDraft, selectQuestions } from "../engine";
import { updateProfile } from "../storage";
import { Heading } from "../components/UI";

export function FocusPracticeStart() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const { profile, session, run } = useStudy();
  const navigate = useNavigate();
  const [starting, setStarting] = useState(false);
  let pool = questions;
  const cid = params.get("case"), qid = params.get("question");
  const unit=chapterLessons.find(l=>l.id===params.get('unit'));
  const group=chapters.find(t=>t.id===params.get('chapter'));
  const chapter=group ?? topics.find(t=>t.id===params.get('topic'));
  const bookmarks = params.get("bookmarks") === "1", wrong = params.get("wrong") === "1";
  if(qid || bookmarks || wrong) pool = reviewQuestions;
  if (cid) pool = pool.filter((q) => q.caseId === cid);
  if (qid) pool = pool.filter((q) => q.id === qid);
  if(unit)pool=pool.filter(q=>unitForQuestion(q)===unit.id);
  else if(group){
    const ids=new Set(chapterLessons.filter(l=>l.chapter===group.id).map(l=>l.id));
    pool=pool.filter(q=>ids.has(unitForQuestion(q)));
  }else if(chapter)pool=pool.filter(q=>q.topic===chapter.id);
  if (bookmarks) pool = pool.filter((q) => profile.bookmarks.some((b) => b.kind === "question" && b.targetId === q.id));
  if (wrong) pool = pool.filter((q) => profile.wrongNotes.some((w) => !w.resolved && w.questionId === q.id));
  if (!cid && !qid && !bookmarks && !wrong && !chapter && !unit) pool = [];
  const title = bookmarks ? "북마크 문제 복습" : wrong ? "오답 다시 풀기" : qid ? "선택 문제 복습" : unit ? unit.title+" · 문제 복습" : chapter ? `${chapter.title} · 문제 복습` : "자료 확인 문제";
  const ids = selectQuestions({pool, count: pool.length, random: false}).ids;
  const start = async () => {
    if (!ids.length || starting) return;
    setStarting(true);
    const draft = newDraft(session.userId, "practice", title, ids, 75, profile.settings.shuffle);
    const saved = await run(updateProfile(session.userId, (p) => {p.draft = draft;}));
    setStarting(false);
    if (saved) navigate("/quiz");
  };
  return <>
    <Heading eyebrow="REVIEW PRACTICE" title={title} description="강의·자료·오답·북마크에서 연결한 문제를 확인합니다. 종합 회차는 회차별 문제 목록에서 선택할 수 있습니다." />
    {profile.draft && <div className="notice">진행 중인 {profile.draft.title}가 있습니다. 시작하면 이 풀이가 교체됩니다. <Link to="/quiz">이어서 풀기 →</Link></div>}
    <section className="panel setup"><h2>{ids.length}문항 복습</h2>
      {cid && caseMap[cid] && <p>{caseMap[cid].title}</p>}
      {qid && questionMap[qid] && <p>{questionMap[qid].stem}</p>}
      <p>{ids.length ? "문항별 답안 확인으로 해설을 읽고, 전체 제출하면 복습 결과가 기록됩니다." : "복습할 문제가 없습니다. 강의·문제에서 북마크하거나 종합 회차를 먼저 풀어 보세요."}</p>
      <div className="actions"><button className="primary" disabled={!ids.length || starting} onClick={() => void start()}>복습 시작<ArrowRight size={16} /></button><Link className="button" to="/cbt">종합 회차 선택</Link>{cid && caseMap[cid] && <Link className="button" to={`/lessons/${caseMap[cid].lessonId}`}><BookOpen size={16} />연결 강의</Link>}</div>
    </section>
  </>;
}
