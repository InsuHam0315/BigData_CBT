import type { SourceRef } from "../types";
import type { lateNotionUnits } from "./late-notion-notes";

interface LessonExample {
  title: string;
  columns: string[];
  rows: string[][];
  takeaway: string;
  refs: SourceRef[];
  summary: [term: string, meaning: string][];
}

export const lateNotionExamples: Record<typeof lateNotionUnits[number]["id"], LessonExample> = {
  NT5: {
    title: "생존자 수와 생존율 비교",
    columns: ["객실 집단", "생존자", "전체", "집단 내 생존율"],
    rows: [["A", "24", "60", "40%"], ["B", "18", "30", "60%"]],
    takeaway: "가상 집단 A의 생존자 수가 더 많지만 생존율은 B가 더 높다. 각 집단 전체를 분모로 삼고 표본 수를 함께 적는다.",
    refs: [{sourceId: "NT5", pages: [1, 2, 8, 9]}],
    summary: [["분포", "히스토그램은 구간별 빈도, 박스플롯은 중앙값과 사분위 범위를 읽는다."], ["예측", "훈련 데이터에서 전처리를 학습하고 검증 데이터에서 성능을 비교한다."]],
  },
  NTML: {
    title: "관계 추출 결과 읽기 · 단위 %",
    columns: ["관계 유형", "정밀도", "재현율", "F1"],
    rows: [["competeProduct", "88.79", "82.03", "85.27"], ["competeTechnology", "100.00", "4.17", "8.00"]],
    takeaway: "기술 간 경쟁 관계는 예측한 건을 모두 맞혔지만 실제 정답의 4.17%만 찾아냈다. 두 지표를 함께 반영한 F1은 제품 간 경쟁 관계가 더 높다.",
    refs: [{sourceId: "NTML", pages: [37]}],
    summary: [["5V", "규모·다양성·속도·정확성·가치 중 어떤 문제인지 사례의 단서로 구분한다."], ["텍스트 마이닝", "형태소 분석 → 특징 표현 → 개체와 관계 추출 → 성능 평가 순으로 살펴본다."], ["분모", "정밀도는 예측한 수, 재현율은 실제 정답 수가 기준이다."]],
  },
  NT52: {
    title: "관계에 맞는 분석 도구 고르기",
    columns: ["분석 목표", "도구", "결과에서 읽을 것"],
    rows: [["직선에 가까운 관계", "피어슨 상관", "선형 관계의 방향과 강도"],
      ["U자 관계", "산점도·상호정보량", "선형 상관에 잘 드러나지 않는 의존성"],
      ["객실 등급을 통제한 관계", "편상관", "등급의 영향을 제거한 잔차 간 상관"],
      ["승객 간 비유사도를 지도에 표시", "MDS", "저차원 좌표에서 보존된 거리 관계"]],
    takeaway: "분류 평가에서는 실제 양성 중 놓치지 않은 비율이 재현율, 양성으로 예측한 건 중 실제 양성인 비율이 정밀도다.",
    refs: [{sourceId: "NT52", pages: [1, 2, 3, 4, 9, 10, 21, 22]}],
    summary: [["차원 축소", "PCA의 점수는 관측 좌표, 로딩은 변수와 축의 연결. MDS는 관측치 간 거리를 보존한다."], ["검증", "전처리를 포함해 훈련 분할에서만 fit한다."]],
  },
  NT61: {
    title: "숫자로 따라가는 K-Means 한 번의 반복",
    columns: ["군집", "현재 중심", "배정된 가상 관측값", "갱신 중심"],
    rows: [["A", "1", "0, 2, 4", "(0 + 2 + 4) ÷ 3 = 2"], ["B", "11", "8, 10, 12", "(8 + 10 + 12) ÷ 3 = 10"]],
    takeaway: "다음 반복에서는 새 중심 2와 10으로 모든 점을 다시 배정한다. 초기 중심과 특성 단위가 달라지면 배정도 달라질 수 있다.",
    refs: [{sourceId: "NT61", pages: [1, 2, 3]}],
    summary: [["반복 순서", "최근접 중심에 배정 → 군집별 평균으로 갱신 → 수렴 확인."], ["결과 비교", "같은 좌표를 가리키는 군집은 번호가 달라도 대응시킬 수 있다."]],
  },
  NTH: {
    title: "실습이 끝났는지 단계별로 확인",
    columns: ["검증 단계", "확인할 증거"],
    rows: [["서비스 시작", "HDFS DataNode와 YARN NodeManager가 각각 등록됨"],
      ["파일 적재", "HDFS 경로에서 파일과 블록별 복제 상태 확인"],
      ["계산 완료", "YARN 작업 상태와 실제 출력 파일을 같이 확인"],
      ["성능 비교", "입력 생성·적재·MapReduce·전체 시간을 구분해 기록"]],
    takeaway: "한 Windows 호스트 안에서 컨테이너를 나누면 서비스와 저장 볼륨을 구분할 수 있다. 호스트 전원이 끊기면 모든 컨테이너가 영향을 받는다.",
    refs: [{sourceId: "NTH", pages: [16, 17, 31, 34, 35, 36, 39, 40]}],
    summary: [["기동", "포맷은 첫 초기화 단계. 재기동 문제는 저장 볼륨을 유지하고 로그와 상태를 확인한다."], ["검증", "목표 복제 계수, 실제 복제본, YARN 작업 성공을 따로 확인한다."]],
  },
  NT9: {
    title: "웹 로그를 날짜별로 집계하는 흐름",
    columns: ["단계", "담당", "하는 일"],
    rows: [["저장", "HDFS", "입력 로그를 여러 노드에 블록으로 저장"],
      ["자원 배분", "YARN", "작업 컨테이너에 CPU와 메모리 배정"],
      ["Map", "Mapper", "각 기록을 (날짜, 1)로 바꿈"],
      ["Shuffle", "중간 데이터 이동·정렬", "같은 날짜의 중간 결과를 한 곳에 모음"],
      ["Reduce", "Reducer", "날짜마다 1을 더해 최종 건수 저장"]],
    takeaway: "날짜 키가 같은 여러 Mapper의 값은 Shuffle에서 모인다. Reduce는 모인 값으로 최종 집계를 계산한다.",
    refs: [{sourceId: "NT9", pages: [6, 7, 10, 11, 18, 19, 20, 21]}],
    summary: [["YARN", "ResourceManager는 전체 자원, NodeManager는 노드별 실행, ApplicationMaster는 작업별 조정을 맡는다."], ["접근 패턴", "HDFS는 파일 저장, Hive는 SQL 질의, HBase는 키 기반 행 조회에 쓴다."]],
  },
  NT92: {
    title: "컨테이너 로컬과 HDFS 사이의 파일 이동",
    columns: ["상황", "명령·옵션", "무엇이 달라지나"],
    rows: [["호스트에서 작업 컨테이너로", "docker cp", "컨테이너의 로컬 파일이 생김"],
      ["로컬에서 HDFS로", "hdfs dfs -put", "HDFS 입력 경로에 파일이 생김"],
      ["분산 태스크에 스크립트 제공", "Streaming -files", "태스크에서 스크립트를 참조할 수 있음"],
      ["HDFS 출력 미리 읽기", "hdfs dfs -cat", "내용을 표준출력으로 보냄"],
      ["HDFS 파일을 로컬에 보관", "hdfs dfs -get", "컨테이너 로컬에 사본을 만듦"]],
    takeaway: "다시 실행할 때 새 HDFS 출력 경로를 지정한다. 작업 최종 상태와 part-* 파일을 함께 확인해야 결과까지 검증된다.",
    refs: [{sourceId: "NT92", pages: [12, 13, 14, 17, 18, 19]}],
    summary: [["Mapper", "줄을 읽고 목적에 맞게 토큰이나 열을 뽑아 (키, 값)을 만든다."], ["Reducer", "정렬된 키가 바뀔 때 이전 합계를 내보내고 마지막 키도 출력한다."]],
  },
  NT121: {
    title: "같은 K-Means를 Hadoop과 Spark로 실행할 때",
    columns: ["단계", "Hadoop MapReduce", "Spark ML"],
    rows: [["입력", "숫자 좌표와 현재 중심을 Mapper에 전달", "숫자 열을 features 벡터로 결합"],
      ["계산", "중심 ID로 모아 Reduce에서 평균을 갱신", "KMeans.fit으로 학습"],
      ["출력", "part-*에서 새 중심을 모아 다음 반복에 전달", "clusterCenters()로 최종 중심 조회"],
      ["비교", "두 실행의 입력 행과 초기화·반복 조건을 기록", "같은 구간을 재고 번호 대신 위치로 중심을 대응"]],
    takeaway: "실습에서 Hadoop의 업로드를 포함한 시간과 Spark의 학습 시간만 비교하면 측정 범위 차이까지 결과에 섞인다.",
    refs: [{sourceId: "NT121", pages: [13, 15, 16, 17, 20, 21, 22, 24, 25]}],
    summary: [["서비스 주소", "spark://는 Spark 실행 자원 연결, hdfs://는 HDFS 파일 접근."], ["입력 기준", "유효 좌표로 학습하고 Pass/Fail은 군집 해석에 참고한다."]],
  },
  NTS: {
    title: "RDD WordCount 실행 순서",
    columns: ["연산", "구분", "중간 결과"],
    rows: [["flatMap", "변환", "문장마다 여러 단어 레코드 생성"],
      ["map", "변환", "단어를 (단어, 1)로 변경"],
      ["reduceByKey", "변환", "파티션을 넘어 같은 단어의 값을 합침"],
      ["saveAsTextFile", "액션", "앞의 변환을 실행해 파티션별 결과를 저장"]],
    takeaway: "결과 전체를 collect로 가져오면 드라이버 메모리를 사용한다. 반복 사용하는 RDD에 cache를 걸면 첫 액션에서 계산된 파티션을 다시 활용할 수 있다.",
    refs: [{sourceId: "NTS", pages: [45, 47, 50, 54, 62, 65, 67]}, {sourceId: "NTR", pages: [4, 6, 7, 8, 9, 10]}],
    summary: [["계획과 실행", "변환은 실행 계획을 이어 붙이고 액션이 실행을 요청한다."], ["실행 역할", "드라이버가 조정, 클러스터 매니저가 자원 할당, 익스큐터가 태스크 실행."]],
  },
};
