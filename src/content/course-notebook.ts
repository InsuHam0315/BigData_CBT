import { focus } from "./note-focus";
import { chapterLessons, chapters, type ChapterLesson } from "./chapters";
import { notebookDocuments, type NoteBlock, type NoteDocument, type NoteSection, type NotePoint } from "../notebook";
import { lateNotionExamples } from "./late-notion-examples";

export type NotebookBook = Pick<NoteDocument,"id"|"title"|"chapters"|"sections">;

// Keep the PDF edition intact for saved links. Split only the sections that span units.
type Placement = {sections: NoteSection[]; points: NotePoint[]};
const placements: Partial<Record<string, Placement>> = {};
function place(docId:string, unit:string, sections:number[], summaries:[number,number[]?][],
               select?: {blocks:number[]; title:string; figure?:string}) {
  const doc=notebookDocuments.find(d=>d.id===docId)!;
  const selected = sections.map(n=>{
      const s=doc.sections.find(s=>s.id===docId+"-s"+n)!;
      return {...s, title:select?.title??s.title, id:select?s.id+"-"+unit:s.id,
        blocks:s.blocks.filter((_,i)=>!select||select.blocks.includes(i+1)).map(b=>({...b,
          link:{to:"/handouts/"+doc.id+"?page="+b.pages[0],label:"원본"}})),
        figureId:select?.figure};
    });
  const target = placements[unit] ??= {sections:[], points:[]};
  target.sections.push(...selected);
  for(const [n,indices] of summaries) target.points.push(...doc.chapters[n-1].points.filter((_,i)=>!indices||indices.includes(i+1)));
}
place("environment","A1",[1,2],[[1],[2,[1,2,3]]]);
place("environment","A2",[4],[[3]]);
place("environment","A3",[5],[[4]]);
place("environment","A4",[6,7],[[5]]);
place("environment","A5",[3,8],[[2,[4,5]]]);
place("bigdata","B1",[1],[[1]]);
place("bigdata","B2",[2,3,4],[[2],[3],[4]]);
place("bigdata","B3",[5],[[5]]);
place("infrastructure","C1",[1],[[1]]);
place("infrastructure","C2",[2,3,4,5],[[2,[1,2,3,4,6]]]);
place("infrastructure","C3",[6],[[2,[5]]]);
place("infrastructure","C4",[7],[[3,[1,2]]]);
place("infrastructure","C5",[8,9],[[3,[3,4,5]]]);
place("infrastructure","D1",[10],[[4,[1]]]);
place("infrastructure","D2",[11],[[4,[2,3,4,5]]]);
place("infrastructure","D3",[12,13],[[5]]);
place("netflix","E1",[1],[[1]]);
place("netflix","E2",[2],[[2]]);
place("netflix","F1",[3],[[3,[1,2,5]]],{blocks:[1,2,3,4,5],title:"결측 현황과 처리 기준"});
place("netflix","F2",[3],[[3,[3,4]]],{blocks:[6,7,8],title:"등록일과 상영 시간 변환"});
place("netflix","F3",[4],[[4]]);
place("netflix","G1",[5],[[5,[1,2,3]]]);
place("netflix","G1",[6],[],{blocks:[2],title:"영화 상영 시간의 분포",figure:"nf-box"});
place("netflix","G2",[6],[],{blocks:[1,5],title:"공개와 등록의 관계",figure:"nf-scatter"});
place("netflix","G2",[7],[[5,[5]]]);
place("netflix","G3",[6],[],{blocks:[3,4],title:"교차표와 색의 의미",figure:"nf-year-month"});
place("netflix","G3",[8],[[5,[4]],[6,[1]]]);
place("netflix","H1",[9],[[6,[2]]]);
place("netflix","H2",[10],[[6,[3]]]);
place("netflix","H3",[11,12],[[6,[4,5,6]]]);
place("netflix","H4",[13],[[7]]);

type Entry = {kind:"note";term:string;meaning:string;points:string[]} |
  {kind:"flow";title:string;steps:string[];note:string} |
  {kind:"table";title:string;columns:string[];rows:string[][];note:string};
const note=(term:string,meaning:string,...points:string[]):Entry=>({kind:"note",term,meaning,points});
const flow=(title:string,steps:string[],tip:string):Entry=>({kind:"flow",title,steps,note:tip});
const table=(title:string,columns:string[],rows:string[][],tip:string):Entry=>({kind:"table",title,columns,rows,note:tip});

// Short, writable takeaways for the textbook sections already placed in the lectures.
const textbook:Record<string,Entry>={
  "FN1-0":note("질문 설계","분석 질문마다 한 행의 의미, 식별 키, 포함할 행과 분모를 정한다.","CSV는 입력, 집계 코드는 처리 방법, 건수표는 출력이다."),
  "FN1-1":table("프로젝트에서 맡는 역할",["분야","점검할 질문"],[
    ["데이터 처리","어디서 저장·계산이 지연되는가?"],["DevOps","다른 환경에서도 같은 절차로 실행되는가?"],["생성형 AI","제안한 함수와 계산 결과를 검증했는가?"]
  ],"실행 환경과 검증 결과를 코드와 함께 남긴다."),
  "FN1-2":flow("데이터가 결과로 바뀌는 순서",["수집","저장","처리","분석","배포"],"단계마다 파일 경로, 열 이름, 자료형, 단위를 약속한다. 파일 누락과 잘못된 집계는 서로 다른 지점에서 확인한다."),
  "FN1-3":table("원천에 따라 달라지는 분석 단위",["원천","확인할 내용","산출물"],[
    ["강의실 센서","측정 시각·온도 단위·결측","시간대별 평균"],["Netflix","작품 ID·유형·복수 장르","유형별 작품 수"]
  ],"표를 공유할 때 입력과 처리 절차도 함께 남긴다."),
  "FN1-4":note("실험 조건","입력 버전, 행 수, 코드, 실행 환경과 측정 구간을 맞춰야 두 실행 시간을 비교할 수 있다."),
  "FN2-0":note("처리량과 지연","처리량은 초당 완료 건수, 지연은 한 건이 들어와 결과가 나올 때까지 걸린 시간이다.","초당 유입이 처리량을 넘으면 대기열이 늘어난다. 허용 지연을 ‘5분 이내’처럼 정한다."),
  "FN2-1":note("5V 측정","저장량·증가량과 유입 속도를 따로 기록한다. 입력 형식, 결측률과 중복률, 결과로 내릴 결정도 확인한다."),
  "FN2-2":table("용량과 적체 계산",["가정","계산","결과"],[
    ["매일 12 GB, 30일 보관","12 × 30","원본 360 GB"],["피크 유입 1,200건/초, 처리 900건/초","(1,200 − 900) × 600초","10분간 18만 건 적체"]
  ],"교재의 가정값이다. 보관 공간에는 복제본·인덱스·백업 비용도 고려한다."),
  "FN2-3":table("같은 집계를 8노드로 나눈 예",["입력","단일","8노드","속도비"],[
    ["1 GB","1분","1분","1배"],["10 GB","9분","2분","4.5배"],["100 GB","88분","13분","약 6.8배"]
  ],"속도비 = 단일 시간 ÷ 분산 시간. 교재 예시에서는 작은 입력일수록 작업 시작·통신 비용의 영향이 크다."),
  "FN2-4":note("Linux 자원 점검","ps는 프로세스, free는 메모리, df는 파일시스템 사용량을 확인한다.","수집·저장·처리 중 병목이 의심되는 단계의 자원부터 확인한다."),
  "FN2-5":flow("AI가 작성한 코드 검토",["함수 존재 확인","버전·의존성 대조","작은 입력 실행","예상값과 비교","수정 기록"],"성능 수치는 입력 크기·노드 수·실행 로그로 확인한다."),
  "FN3-0":note("카탈로그의 범위","Kaggle의 Dataset은 데이터와 설명, Notebook은 실행 코드다. 이 카탈로그에서 유형별 작품 수는 셀 수 있지만 시청 횟수는 알 수 없다."),
  "FN3-1":note("열 이름 먼저 읽기","3%, 7:19, 23:59는 작품 제목이다. 같은 행의 type과 duration을 보면 각각 TV 4시즌, 영화 93분, 영화 78분이다."),
  "FN3-2":note("키와 유효 N","show_id 중복과 동명 작품을 구분한다. 감독이 알려진 작품은 7,787 − 2,389 = 5,398편이다.","결측 건수는 isna().sum(), 결측 비율은 isna().mean()으로 확인한다."),
  "FN3-3":note("단위 열 분리","duration_value와 duration_unit을 함께 보관한다. 93 min과 4 Seasons는 각각 분과 시즌으로 따로 집계한다."),
  "FN3-4":note("고정본 검산","영화 5,377편과 TV 2,410편을 합치면 7,787편이다.","영화 상영 시간의 중앙값은 98분이다. 가운데 50%는 86~114분이며 IQR은 28분이다."),
  "FN3-5":flow("장르별 관람 등급 구성비",["show_id로 등급 연결","결측을 Missing으로 표기","장르×등급 건수표 작성","각 셀 ÷ 행 합 × 100"],"한 행은 한 장르다. 해당 장르 안에서 등급별 비율의 합은 100%가 된다."),
  "FN3-6":note("등록 연도","공개 연도와 등록 연도는 다른 사건을 나타낸다. 등록 연도가 공개 연도보다 이른 후보 12건은 원자료에서 확인한다."),
  "FN3-7":note("결론의 범위","2020년은 전체 2,009건이고 2021년은 일부 기간 117건이다. 같은 기간을 비교해야 등록 추세를 판단할 수 있다."),
};

const applications:Record<string, Entry[]> = {
  W03:[table("승객 수와 생존율의 분모",["집계","세는 대상"],[
    ["size()","해당 집단의 승객 전체"],["Age.count()","나이가 기록된 승객"],["Survived.mean()","생존 여부가 기록된 승객 중 생존 비율"]
  ],"같은 집단도 집계하는 열의 결측 여부에 따라 분모가 달라진다.")],
  W04:[table("10 GiB 파일과 복제 계수 3",["블록 크기","논리 블록","총 사본"],[
    ["64 MiB","160개","480개"],["128 MiB","80개","240개"],["256 MiB","40개","120개"],["512 MiB","20개","60개"]
  ],"블록 수는 파일 크기 ÷ 블록 크기를 올림한다. 총 사본 수는 블록 수에 복제 계수를 곱한다. 맵 태스크 수는 입력 분할 수로 결정된다."),
  flow("쓰기 파이프라인",["NameNode에 생성 요청","블록 ID·노드 목록 수신","클라이언트 → DN1 → DN2 → DN3","역순 ACK","파일 닫기"],"클라이언트는 패킷을 첫 DataNode에 전송한다. 나머지 노드에는 앞 노드가 전달한다.")],
  W05:[table("과일 두 줄의 집계",["단계","데이터","행 수"],[
    ["입력","apple banana apple / banana orange","2"],
    ["Map","apple, banana, apple, banana, orange에 각각 1","5"],
    ["정렬","apple, apple, banana, banana, orange","5"],
    ["Reduce","apple 2 / banana 2 / orange 1","3"]
  ],"2 + 2 + 1 = 5. 정렬을 빼면 같은 단어가 여러 묶음으로 나뉠 수 있다.")],
  W06:[table("Combiner 적용 전후의 전송량",["맵 태스크","적용 전(천 건)","적용 후(천 건)"],[
    ["M1","2,240","186"],["M2","2,180","181"],["M3","2,260","188"],["M4","2,250","187"],["합계","8,930","742"]
  ],"교안 예시의 감소율은 (8,930 − 742) ÷ 8,930 × 100 ≈ 91.7%다. 레코드 수, 전송 바이트, 실행 시간은 각각 따로 비교한다.")],
};
const recall:Record<string,[string,string][]>={
  A5:[["자원 점검","ps로 프로세스, free로 메모리, df로 저장 공간을 확인한다."]],
  B1:[["피크 적체","유입이 처리보다 많은 구간에서 초당 초과량에 지속 시간을 곱한다."]],
  C3:[["윈도우","텀블링은 구간이 겹치지 않고 슬라이딩은 설정에 따라 겹칠 수 있다."],["멱등성","같은 이벤트를 다시 처리해도 최종 결과가 같다."]],
  C4:[["지역성","블록을 보유한 노드 가까이에서 계산하면 네트워크 전송을 줄일 수 있다."]],
  D1:[["중복","키와 관찰 단위를 정하고 실제 반복 관측과 중복 적재를 구분한다."],["이상값","원자료와 단위를 확인한 뒤 처리 기준을 기록한다."]],
  E2:[["AI 검증","함수와 버전을 확인하고 작은 입력의 예상값과 실제 출력을 대조한다."]],
  F2:[["연도","release_year는 공개 연도, added_year는 등록일에서 뽑은 연도다."]],
  F3:[["분모","7,787작품에서 작품–장르 관계 17,071건이 나온다."]],
  G2:[["산점도","점 하나의 관찰 단위와 양쪽 축의 단위를 먼저 읽는다."],["추세","완전한 한 해와 일부 기간의 건수를 직접 비교하지 않는다."]],
  G3:[["행 백분율","셀 건수를 같은 행 합계로 나누면 각 집단 내부의 구성을 비교할 수 있다."]],
  H1:[["차수","노드에 연결된 엣지 수를 센다."],["중심성","같은 그래프 안에서 가능한 연결 수를 기준으로 해석한다."]],
  H2:[["불용어","분석 목적에 맞춰 제외할 단어 목록을 정한다."],["비교 조건","문서 수와 토큰화·정규화 기준을 함께 남긴다."]],
  W03:[["생존율","Survived가 0과 1이면 그 평균이 생존 비율이다. 집단별 승객 수도 표시한다."]],
  NT5:[["FamilySize","SibSp + Parch + 1로 본인까지 센다. 대체값 계산은 훈련 자료에서만 한다."]],
  NT52:[["분류 평가","정밀도는 TP/(TP+FP), 재현율은 TP/(TP+FN)이다."]],
  NTML:[["평가 단위","관계의 종류와 방향을 확인한다. 일부만 찾은 경우 높은 정밀도와 낮은 재현율이 함께 나타날 수 있다."]],
  NT61:[["반복","가까운 중심에 배정한 뒤 각 군집의 좌표별 평균으로 중심을 갱신한다."]],
  W04:[["장애 대응","블록 복제는 데이터 손실 위험, HA는 서비스 중단, Federation은 네임스페이스 규모를 다룬다."]],
  NT9:[["실행","HDFS의 입력을 작업 컨테이너에서 읽고 결과를 저장한 뒤 할당받은 자원을 반납한다."]],
  NTH:[["검증","DataNode 3개, NodeManager 3개, 실제 블록 위치와 YARN 작업 성공을 따로 확인한다."]],
  W05:[["검산","입력 2행 → 중간 결과 5행 → 최종 3행. 최종 건수의 합은 5다."]],
  NT92:[["시간 비교","같은 조건으로 1만·10만·100만 행을 실행하고 성공한 작업의 real을 비교한다."]],
  W06:[["정확성","모든 출력 파일을 모아 정렬하고 적용 전후 결과를 diff로 비교한다."],["효율","Reduce input records와 Reduce shuffle bytes를 각각 비교한다."]],
  NTS:[["지연 평가","변환은 계산 계획을 만들고 액션이 실행을 요청한다. 반복 사용할 파티션은 캐시할 수 있다."]],
  NT121:[["비교 기준","특성·초기 중심·종료 조건을 맞추고 군집 번호 대신 중심 좌표와 군집별 점 수를 대조한다."]],
};

function buildUnit(l:ChapterLesson){
  const original=placements[l.id];
  const sections=[...(original?.sections??[])];
  // Match the original lecture paragraphs to their specific handwritten section.
  const sectionOrder:Record<string,number[]> = {
    A1:[0,0,1,1], A4:[0,0,0,1,1,1], A5:[0,0,0,0,1],
    B2:[0,1,1,1,2,2], C2:[0,1,1,2,3,3], C5:[0,0,0,1,1,1],
    D3:[0,0,0,0,0,1], G1:[0,0,1,1], G2:[0,1,1,1], G3:[0,1,1,1,1], H3:[0,0,1,1,1],
  };
  function add(id:string,title:string,entries:Entry[],pages:number[],lessonIndex?:number){
    const evidence={pages,highlightIds:[]};
    const blocks=entries.map((entry,i):NoteBlock=>{
      const base={...evidence,id:id+"-b"+i};
      return entry.kind==="table"
        ? {...base,...entry,rows:entry.rows.map(cells=>({...evidence,cells}))}
        : {...base,...entry};
    });
    sections.push({id,title,pages,blocks,lessonIndex});
  }
  l.sections.forEach((s,i)=>{
    const {sourceId,pages}=s.source;
    const id=l.id+"-section-"+i;
    if(s.pairs){
      add(id,s.heading,s.pairs.map(([term,text])=>{
        const [definition,...points]=text.split(/(?<=다\.) +/);
        return note(term,definition,...points);
      }),pages,i);
    }else if(s.anchor){
      add(id,s.heading,[textbook[s.anchor]],pages,i);
    }else if(sourceId==="FINAL19" && l.id==="F3" && pages.includes(16)){
      add(id,s.heading,[table("복수값을 펼친 결과",["항목","관계 수","고유 작품 수"],[
        ["장르","17,071","7,787"],["감독","6,114","5,398"],["출연진","55,953","7,069"],["국가","9,063","7,280"]
      ],"한 작품에 감독 두 명이 있으면 감독 관계는 두 건, 작품은 한 편으로 센다.")],pages,i);
    }else if(sourceId==="FINAL19" && l.id==="F3"){
      add(id,s.heading,[note("장르 보유율","장르마다 해당 작품 수를 전체 작품 수로 나눈다. 한 작품이 여러 장르에 속하므로 합이 100%를 넘을 수 있다.")],pages,i);
    }
  });
  if(!original){
    const example=Object.entries(lateNotionExamples).find(([id])=>id===l.id)?.[1];
    const entries=example?[table(example.title,example.columns,example.rows,example.takeaway)]:applications[l.id];
    const steps=l.readOrder;
    add(l.id+"-practice","예제로 확인하기",[...entries,flow("풀이 순서",steps,l.keyPoints[1])],[]);
  }
  const points:NotePoint[]=original?[...original.points]:l.terms.map(([term,meaning,hint])=>({
    term,meaning:meaning+" · "+hint,pages:[],highlightIds:[]
  }));
  for(const [term,meaning] of recall[l.id]??[])points.push({term,meaning,pages:[],highlightIds:[]});
  const grouped=sections.flatMap((section,index)=>{
    const extra:NoteSection[]=l.sections.flatMap((s,i)=>{
      if(s.pairs||s.source.sourceId==="FINAL19"||(sectionOrder[l.id]?.[i]??0)!==index)return [];
      const id=l.id+"-section-"+i;
      return [{id,title:s.heading,pages:s.source.pages,lessonIndex:i,blocks:[]}];
    });
    return [section,...extra];
  });
  const picks=focus[l.id];
  return {
    sections:grouped.map(s=>({...s,blocks:s.blocks.map(b=>{
      const name=b.kind==="note"?b.term:b.title;
      return picks.body.some(term=>name.startsWith(term))?{...b,recommended:true}:b;
    })})),
    points:points.map(p=>picks.summary.includes(p.term)?{...p,recommended:true}:p)
  };
}

export const courseNotebooks:NotebookBook[]=chapters.map(chapter=>{
  const units=chapterLessons.filter(l=>l.chapter===chapter.id).map(l=>({lesson:l,...buildUnit(l)}));
  return {
    id:chapter.id,title:chapter.id+" · "+chapter.title,
    sections:units.flatMap(u=>u.sections),
    chapters:units.map(({lesson,sections,points},i)=>({
      id:lesson.id,title:chapter.id+(i+1)+" · "+lesson.title,sectionIds:sections.map(s=>s.id),points
    })),
  };
});
