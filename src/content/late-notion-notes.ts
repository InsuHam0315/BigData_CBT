import type { Source, SourceRef } from "../types";

export const lateNotionSources: Source[] = [
  { id: "NT5", filename: "5주차 · 타이타닉 (노션)", role: "primary", pages: 12 },
  { id: "NT52", filename: "5-2주차_노션.pdf", role: "primary", pages: 26 },
  { id: "NT61", filename: "6-1주차_노션.pdf", role: "primary", pages: 3 },
  { id: "NTH", filename: "하둡설치 (노션)", role: "primary", pages: 44 },
  { id: "NT9", filename: "9주차 (노션)", role: "primary", pages: 21 },
  { id: "NT92", filename: "9-2주차 (노션)", role: "primary", pages: 19 },
  { id: "NT121", filename: "12-1주차 · Hadoop–Spark 설치 (노션)", role: "primary", pages: 26 },
  { id: "NTS", filename: "아파치스파크개요.pdf", role: "supplement", pages: 68 },
  { id: "NTR", filename: "2.Apache_Spark_RDD_Deep_Dive.pdf", role: "supplement", pages: 11 },
];

interface NoteSection {
  title: string;
  ref: SourceRef;
  points: [term: string, note: string][];
}

function section(title: string, sourceId: string, pages: number[], points: NoteSection["points"]): NoteSection {
  return { title, ref: { sourceId, pages }, points };
}

export const lateNotionUnits = [
  { id: "NT5", topic: "N1", title: "5주차 · 타이타닉 EDA와 생존 예측", summary: "라벨 여부 확인 → 구간과 분모 결정 → 특성 생성 → 검증 데이터로 모델 비교.", notes: [
    section("데이터와 그래프", "NT5", [2, 5, 6, 7, 8, 9], [
      ["훈련·제출", "train.csv에는 Survived가 있다. test.csv는 예측 대상이고, gender_submission.csv는 제출 양식 예시다. 성능 평가는 라벨이 공개된 데이터에서 검증 세트를 분리해 수행한다."],
      ["히스토그램", "구간별 관측 수를 센다. 집단 크기가 다르면 비교 목적에 따라 비율이나 밀도로 맞추고, 두 집단의 구간 경계를 통일한다."],
      ["박스플롯·표준편차", "박스는 Q1~Q3, 안쪽 선은 중앙값이다. 표준편차는 평균 주변의 퍼짐을 수치화한다. 꼬리가 길면 평균과 중앙값의 차이도 확인한다."],
    ]),
    section("예측으로 연결", "NT5", [3, 4, 8, 9, 10, 11, 12], [
      ["생존율", "집단 내 생존자 수 ÷ 그 집단의 전체 인원. 성별과 객실 등급을 나눠 보면 전체 평균에 가려진 패턴을 확인할 수 있다."],
      ["FamilySize", "SibSp + Parch + 1. 각 행의 동승 가족에 본인을 포함한다."],
      ["전처리·모델", "결측 대체값 등은 훈련 데이터로 정하고 검증·테스트에 적용한다. 로지스틱 회귀, 결정트리, 랜덤포레스트는 같은 검증 분할과 지표로 비교한다."],
    ]),
  ]},
  { id: "NT52", topic: "N2", title: "5-2주차 · 관계 탐색과 모델 평가", summary: "변수 관계의 모양에 맞춰 탐색 도구를 고르고 모델 평가까지는 훈련 정보와 검증 정보를 분리.", notes: [
    section("관계·차원 축소", "NT52", [1, 2, 3, 4, 7, 8, 9, 10], [
      ["피어슨 상관·선형 회귀", "상관은 선형 관련성의 방향과 강도에 초점. 회귀는 설명변수의 변화에 따라 반응값이 어떻게 달라지는지를 식으로 표현한다."],
      ["MI·편상관", "MI는 비선형 의존성 탐색에 활용할 수 있다. 편상관은 통제 변수의 영향을 제거한 잔차끼리의 선형 관계를 본다."],
      ["PCA·MDS", "PCA는 분산을 보존하는 선형 축을 만든다. 로딩은 변수와 축의 연결, 점수는 관측치의 새 좌표, 설명분산비는 보존한 분산 비율이다. MDS는 관측치 사이의 거리를 저차원에서 보존하는 데 초점을 둔다."],
    ]),
    section("분류·평가", "NT52", [13, 15, 17, 18, 20, 23, 24, 26], [
      ["파이프라인", "분할 후 훈련 세트로 변환기와 모델을 학습. 검증에는 훈련의 변환을 그대로 적용한다."],
      ["다항 로지스틱", "제곱 및 상호작용 특성을 만들면 원래 좌표에서 곡선 경계를 표현할 수 있다. 최종 결과는 여전히 분류 확률이다."],
      ["지표", "정밀도 = TP/(TP+FP), 재현율 = TP/(TP+FN), F1은 둘의 조화평균. ROC는 임곗값을 바꿔 FPR과 TPR을 비교한다. 양성 누락 비용을 고려해 지표와 임곗값을 정한다."],
    ]),
  ]},
  { id: "NT61", topic: "N3", title: "6-1주차 · K-Means", summary: "가장 가까운 중심에 배정 → 군집별 평균으로 중심 갱신 → 반복. 거리 척도·초기화·이상치가 결과에 영향.", notes: [
    section("학습과 해석", "NT61", [1, 2, 3], [
      ["배정과 갱신", "각 점을 가장 가까운 중심으로 보낸다. 그 중심에 배정된 점들의 특성별 산술평균으로 중심을 바꾼다."],
      ["민감도", "k를 설정해야 한다. 초기 중심과 이상치의 영향을 받으며 단위가 크게 다른 변수는 거리 계산을 지배할 수 있다."],
      ["출력", "labels_는 관측별 군집 번호, cluster_centers_는 중심 좌표다. 두 실행의 군집 번호는 서로 바뀔 수 있으므로 특징과 중심부터 비교한다."],
    ]),
  ]},
  { id: "NTH", topic: "N4", title: "하둡설치 · Windows Docker 실습", summary: "한 Windows 호스트의 Docker 컨테이너로 HDFS·YARN 구성. 서비스 기동, 복제, 작업 완료, 구간별 시간을 따로 검증.", notes: [
    section("구성·검증", "NTH", [2, 4, 8, 10, 16, 17, 19, 20, 21, 22, 31, 32, 34, 35], [
      ["저장·실행", "NameNode에 경로와 블록 메타데이터, DataNode에 실제 블록, YARN에 계산 자원. 컨테이너가 여러 개여도 Windows 호스트의 장애 영역은 공유한다."],
      ["최초 포맷", "새 네임스페이스를 처음 초기화하는 단계. 재기동 문제는 서비스 로그, 기존 상태, 주소, 데몬, HDFS 보고서부터 본다."],
      ["복제 검증", "HDFS에서 파일의 블록과 복제 위치를 확인한다. 목표 복제 계수, 실제 건강한 복제본, YARN 실행 노드 수는 서로 다른 지표다."],
      ["주소", "Windows 브라우저에서는 게시된 호스트 포트, Compose 내부에서는 해당 서비스 이름과 내부 포트를 사용한다. 웹 UI와 HDFS RPC는 용도가 다르다."],
    ]),
    section("WordCount·벤치마크", "NTH", [23, 26, 29, 30, 36, 39, 40, 42, 43, 44], [
      ["토큰화", "공백 분리만 하면 대소문자와 문장부호가 다른 표현이 별도 키가 될 수 있다. 분석 목적에 맞는 정규화 후 단어와 1을 출력한다."],
      ["측정 구간", "generate_s는 로컬 데이터 생성, upload_s는 HDFS 적재, mapreduce_s는 작업 실행, total_s는 전체 흐름이다. 규모, 복제, 자원과 측정 범위를 맞춰 반복 비교한다."],
    ]),
  ]},
  { id: "NT9", topic: "N5", title: "9주차 · Hadoop 생태계와 YARN", summary: "HDFS가 저장하고 YARN이 CPU·메모리를 배정하며 MapReduce가 분산 계산. Shuffle은 같은 키를 모으는 단계.", notes: [
    section("저장·자원·질의", "NT9", [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], [
      ["워크로드", "대량 로그 순차·배치 처리와 키 기반 행 조회는 접근 패턴이 다르다. HDFS는 분산 파일 저장, Hive는 SQL 분석, HBase는 키 기반 조회에 적합하다."],
      ["YARN 3역할", "ResourceManager는 전체 자원 조정, NodeManager는 노드별 컨테이너 실행과 상태 보고, ApplicationMaster는 개별 작업의 자원 요청과 진행 조정."],
      ["YARN 컨테이너", "작업에 할당되는 CPU·메모리 등의 실행 단위. Hadoop 1에서 한곳에 모였던 관리 책임을 분리해 서로 다른 처리 엔진을 지원한다."],
    ]),
    section("MapReduce 흐름", "NT9", [18, 19, 20, 21], [
      ["InputSplit → Map", "입력 레코드를 나눠 읽고 중간 (key, value)를 만든다."],
      ["Shuffle → Reduce", "같은 키의 중간 결과를 같은 Reduce 파티션으로 보내 정렬·그룹화한 뒤 키별로 집계하고 결과를 저장한다."],
    ]),
  ]},
  { id: "NT92", topic: "N6", title: "9-2주차 · HDFS 명령과 Streaming", summary: "로컬 파일과 HDFS 경로를 구분하고, shuffle로 모인 키별 합계와 실제 출력 파일까지 확인.", notes: [
    section("작업 설정과 파일 경로", "NT92", [8, 9, 10, 11, 12, 17, 18, 19], [
      ["YARN 실행", "HDFS 기본 URI는 파일 접근 대상, mapreduce.framework.name은 실행 환경, mapreduce_shuffle은 Map 중간 결과를 Reduce에서 읽는 보조 서비스다."],
      ["두 파일시스템", "docker cp는 컨테이너 로컬 파일시스템까지 옮긴다. hdfs dfs -put은 HDFS 적재, -get은 로컬로 가져오기, -cat은 HDFS 파일 내용 읽기."],
      ["출력과 재실행", "출력 디렉터리가 이미 있으면 새 고유 경로로 실행한다. 스크립트는 -files로 작업 노드에 전달하고 part-*로 실제 결과를 확인한다."],
    ]),
    section("Streaming 입출력", "NT92", [13, 14, 15, 16, 17], [
      ["파이프", "Python mapper에 표준입력으로 줄이 전달된다. mapper는 탭으로 키와 값을 나누고 reducer는 정렬된 동일 키를 연속해서 읽어 합산한다."],
      ["CSV 처리", "공백 중심 WordCount와 CSV 열 파싱은 다른 문제다. 올바른 구분자와 헤더 규칙은 수집 형식에 맞춰 정한다."],
    ]),
  ]},
  { id: "NT121", topic: "N7", title: "12-1주차 · Hadoop과 Spark K-Means", summary: "HDFS 저장은 공유할 수 있고 계산 엔진은 별도. 동일한 데이터·초기화·반복·측정 구간으로 실행을 비교.", notes: [
    section("서비스와 Hadoop 반복", "NT121", [2, 4, 6, 7, 10, 12, 13, 15, 16, 17, 18, 19, 20, 22], [
      ["Spark Standalone", "Spark master 주소는 실행 자원 연결, hdfs:// URI는 입력·출력 파일 접근에 사용한다."],
      ["MR K-Means", "Map에서 최근접 중심 ID와 좌표·개수 1을 내보낸다. Reduce에서 좌표 합 ÷ 개수로 다음 중심을 만들고, 출력 조각을 모아 다음 반복에 전달한다."],
      ["라벨", "Pass/Fail은 실습 원본에 함께 있는 라벨이다. 실습의 K-Means는 좌표로 군집을 구성하고 라벨은 해석에 참고한다."],
    ]),
    section("Spark 구현과 비교", "NT121", [20, 21, 22, 23, 24, 25], [
      ["특성 벡터", "필요한 열을 숫자로 변환하고 유효 행을 선택한 후 VectorAssembler로 features를 만든다. KMeans.fit이 학습하고 clusterCenters()가 중심을 반환한다."],
      ["공정한 비교", "입력 행·특성·k·초기화·정지 조건·자원·측정 구간을 맞춘다. 중심의 번호는 실행 간 의미가 바뀔 수 있으므로 위치로 대응시킨다."],
    ]),
  ]},
  { id: "NTS", topic: "N8", title: "보충 · Spark 개요와 RDD", summary: "변환은 실행 계획을 만들고 액션이 실행을 요청. 같은 키를 합칠 때 셔플이 생길 수 있고 반복 재사용 시 캐싱을 검토.", notes: [
    section("Spark 구성 요소", "NTS", [8, 10, 19, 23, 28, 33, 54, 57, 62, 65, 67], [
      ["역색인", "문서에서 단어를 뽑아 같은 단어로 모으면 단어 → 문서 목록을 얻는다. 필요하면 문서별 등장 횟수도 함께 저장한다."],
      ["생태계", "Spark Core는 실행 기반, Spark SQL은 구조화된 데이터, MLlib는 기계학습, GraphX는 그래프, 스트리밍 모듈은 계속 들어오는 데이터 처리에 쓰인다."],
      ["실행 역할", "드라이버가 계획과 작업을 조정하고, 클러스터 매니저가 자원을 배정하며, 익스큐터가 태스크를 실행한다. 셔플 경계에서 스테이지가 나뉠 수 있다."],
    ]),
    section("RDD 한 장 정리", "NTR", [3, 4, 5, 6, 7, 8, 9, 10, 11], [
      ["RDD", "여러 파티션으로 분산된 불변 컬렉션. map·filter·flatMap은 원본을 바꾸지 않고 새 RDD를 정의한다."],
      ["변환·액션", "변환을 연결해 계보를 쌓고 count·saveAsTextFile 같은 액션으로 실행을 요청한다. collect는 전체 결과를 드라이버로 가져온다."],
      ["셔플·캐싱", "reduceByKey는 같은 키를 모아 파티션 간 이동을 일으킬 수 있다. cache를 호출한 RDD는 액션에서 계산되며, 반복 사용할 때 재계산을 줄일 수 있다."],
    ]),
  ]},
] as const satisfies readonly { id: string; topic: string; title: string; summary: string; notes: NoteSection[] }[];
