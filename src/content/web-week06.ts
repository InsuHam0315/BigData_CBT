export const webWeek06Path = "/handouts/web-week-06";

export const week06Notes = [
  {id:"flow", title:"2.1 MapReduce 실행 모델", pages:"2–4", points:[
    ["InputSplit과 HDFS 블록", "스플릿은 맵 태스크 하나가 읽는 논리적 범위다. 블록은 HDFS의 물리적 저장 단위다. 스플릿 수가 맵 태스크 수를 결정하며, 일반적인 입력 형식은 데이터 지역성을 위해 스플릿을 블록에 가깝게 잡는다."],
    ["Map → Partition → Sort", "Map은 레코드별로 중간 키·값을 방출한다. Partitioner는 보낼 Reducer를 정하고 맵 측은 각 파티션 안에서 키를 정렬한다."],
    ["Shuffle → Reduce → Output", "Reducer는 각 Mapper에서 자신에게 배정된 파티션을 가져와 병합·그룹화한다. Reduce는 키별 값을 처리하고, 교안 실습은 Reducer별 part 파일을 HDFS에 남긴다."],
    ["Java WordCount 타입", "TextInputFormat이 바이트 오프셋 LongWritable과 한 줄 Text를 제공한다. Map은 단어 Text와 IntWritable 1을 출력한다. Reduce는 단어와 Iterable<IntWritable>을 받아 단어와 총합을 출력한다."],
    ["Streaming 입출력", "외부 프로그램은 표준입출력의 줄을 사용한다. 기본 규칙은 첫 탭 앞을 키로, 나머지를 값으로 읽는다. Python Reducer는 키 경계를 추적하고 입력이 끝나면 마지막 그룹을 출력한다."],
  ]},
  {id:"shuffle", title:"2.2 셔플 · 버퍼, 스필, 병합", pages:"4–5", points:[
    ["맵 측", "중간 레코드를 메모리 버퍼에 쌓고, 임계치에 이르면 파티션별 키 정렬 후 로컬 디스크에 스필한다. 여러 스필 파일은 맵 측에서 병합한다."],
    ["리듀스 측", "각 Reducer가 자신의 파티션을 각 Mapper에서 HTTP로 가져오고, 읽어온 결과를 병합해 같은 키의 값을 연속으로 받는다. 전송과 병합은 일부 겹칠 수 있다."],
    ["설정 읽기", "교안의 기본값 예시는 io.sort.mb 100 MB, spill.percent 0.80, io.sort.factor 10, shuffle.parallelcopies 5다. 각각 정렬 버퍼, 스필 임계 비율, 병합 묶음 크기, 병렬 페치 수에 해당한다."],
  ]},
  {id:"combiner", title:"2.2 Combiner · 어디까지 미리 합칠 수 있는가", pages:"4–6", points:[
    ["호출 횟수", "스필이나 맵 측 병합 시 중간 결과를 줄이는 선택 단계다. 프레임워크가 호출을 건너뛰거나 여러 번 실행해도 최종 결과가 같아야 한다."],
    ["안전한 집계", "정수 합계, 최대·최소는 부분 결과를 다시 합칠 수 있다. COUNT는 각 레코드를 1로 표현하고 부분합을 더한다. 순서에 민감한 연산은 입력 순서가 바뀌어도 의도한 결과를 만들 수 있는지 별도로 판단한다."],
    ["평균·중앙값", "10, 20, 60의 전체 평균은 30이다. 앞 두 값의 평균 15를 60과 동등하게 평균 내면 37.5가 된다. (합, 개수)를 성분별로 합친 뒤 마지막에 나누면 된다. 부분 중앙값의 목록만으로는 일반적으로 전체 중앙값을 복구할 수 없다."],
    ["타입과 카운터", "부분 결과는 후속 Combiner와 Reducer가 읽을 수 있어야 한다. 같은 Map 코드에서는 Map output records가 그대로이고, 축약 효과는 Reduce input records와 Reduce shuffle bytes 등에서 확인한다."],
  ]},
  {id:"partition", title:"2.2 Partitioner · 키 분배와 데이터 스큐", pages:"5–6", points:[
    ["HashPartitioner", "중간 키의 해시를 이용해 파티션을 정한다. 같은 키는 같은 Reducer로 가므로, 특정 키의 빈도가 압도적이면 Reducer 수만 늘려도 그 키가 여러 곳으로 나뉘지 않는다."],
    ["복합 키", "KeyFieldBasedPartitioner로 (상태코드, 경로) 중 상태코드만 분배 기준으로 잡으면 같은 상태코드는 같은 Reducer에 도착한다. 이 설정에서 서로 다른 경로는 각각의 전체 키로 정렬·집계할 수 있다."],
    ["쏠림 완화", "부분 집계가 가능한 경우 아주 빈번한 키에 접미사를 붙여 여러 Reducer에 나눈 후, 다음 잡에서 접미사를 제거한 원래 키로 부분 결과를 합친다."],
  ]},
  {id:"patterns", title:"2.3 대표 패턴 · 집계, 조인, 정렬, 역색인", pages:"6–7", points:[
    ["집계", "Map이 (그룹 키, 부분값)을 내고 Reduce가 그룹별 합·개수·최대·최소 등을 계산한다. 일자별 매출이나 상태코드별 요청 수에 적용한다."],
    ["Reduce-side Join", "양쪽 입력에서 (조인 키, 출처 태그와 레코드)를 내보낸다. Reducer가 태그를 구분해 같은 조인 키의 양쪽 레코드를 결합한다."],
    ["Total Order Sort", "일반적인 다중 Reducer 출력은 파티션 내부가 키 순서다. 전체 순서가 필요하면 Reducer를 하나 사용하거나 TotalOrderPartitioner로 키 범위를 나누고 파티션 순서대로 출력 파일을 읽는다."],
    ["역색인", "Map이 (단어, 문서 식별자)를 방출하고 Reduce가 해당 단어의 문서별 빈도를 포스팅 목록으로 만든다. 값이 문서명이면 정수 합산용 WordCount Reducer는 그대로 재사용할 수 없다."],
  ]},
  {id:"spark", title:"2.4 MapReduce의 한계와 Spark", pages:"7–8", points:[
    ["잡 사이 비용", "교안의 방식으로 MapReduce 잡을 잇는 경우 이전 잡 결과를 HDFS에 쓴 다음 읽는다. 반복 학습이나 그래프처럼 데이터 재사용이 잦으면 잡 기동과 디스크 입출력 비용이 누적된다."],
    ["캐시와 지연 평가", "Spark는 중간 데이터를 메모리에 캐시해 재사용하고, 변환을 지연 평가해 DAG로 실행 단계를 구성한다. 키 재분배가 필요한 연산에서는 Spark도 셔플과 스큐 영향을 받는다."],
  ]},
  {id:"lab", title:"3. Streaming 실습과 카운터 검증", pages:"8–11", points:[
    ["로컬 → HDFS → YARN", "텍스트·접근 로그로 작은 로컬 입출력을 먼저 검증한다. 정렬한 Map 출력을 Reducer에 연결해 키 경계와 마지막 키를 확인한 다음, HDFS 입력과 새 출력 경로를 지정해 Streaming 잡을 실행한다. 교안은 -D와 -files를 Streaming 옵션보다 앞에 둔다."],
    ["로그와 역색인", "로그 Mapper는 상태코드와 요청 경로를 뽑는다. 파싱에 실패한 줄은 stderr의 reporter:counter:그룹,이름,증가값으로 센다. 역색인 Mapper는 mapreduce_map_input_file에서 문서 식별자를 얻는다."],
    ["정확성", "Combiner 없이 실행한 결과와 적용한 결과의 모든 부분 파일을 읽어 각각 정렬한 뒤 diff로 대조한다. 로컬 시험에는 서로 다른 키, 반복 키, 마지막 키, 탭 경계, 부분합 사례를 넣을 수 있다."],
    ["성능", "Map output records, Combine input·output records, Reduce input records, Reduce shuffle bytes를 같은 입력과 클러스터 조건에서 비교한다. 레코드 수와 전송 바이트를 각각 계산하고 실행 시간도 별도 관측값으로 읽는다."],
  ]},
  {id:"assignment", title:"3.1 과제 1 · 재현성과 검증 기록", pages:"11–12", points:[
    ["재현 가능한 저장소", "교안은 실행 환경·노드와 Reducer 수·데이터 출처와 크기·명령 전문·입출력 예시·폴더 구조를 README에서 확인하도록 한다."],
    ["결과와 AI 사용 기록", "집계·역색인·Combiner 적용 코드와 로컬 검증을 남긴다. 적용 전후 정렬 출력 대조와 카운터·감소율을 첨부하고, docs/ai-usage.md에 프롬프트·생성 결과·결함·수정을 기록한다."],
  ]},
] as const;

export const week06Summary = [
  {term:"InputSplit", meaning:"맵 태스크 하나의 논리적 입력 범위이며, 스플릿 수가 맵 태스크 수를 결정한다."},
  {term:"셔플", meaning:"파티션별로 정렬·스필·병합한 Map 출력을 담당 Reducer가 가져와 키별로 모은다."},
  {term:"Combiner", meaning:"호출이 0회 또는 여러 회여도 같은 답을 내도록 부분 결과를 설계한다. 평균은 (합, 개수)로 전달한다."},
  {term:"Partitioner", meaning:"키를 어느 Reducer에 보낼지 결정한다. 분배 기준, 그룹 기준, 전체 정렬을 각각 확인한다."},
  {term:"Streaming Reducer", meaning:"정렬된 텍스트 줄에서 탭 구분자·키 경계·마지막 그룹을 직접 처리한다."},
  {term:"결과 검증", meaning:"정렬한 출력의 diff로 정확성을 확인하고, 입력 레코드 수와 셔플 바이트로 축약 효과를 읽는다."},
];
