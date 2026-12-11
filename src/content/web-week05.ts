export const webWeek05Path = "/handouts/web-week-05";

export const week05Notes = [
  { id:"map", title:"2.1 Map · 단어를 키와 값으로 변환", pages:"2–3", points:[
    ["입력과 출력", "Mapper는 표준입력에서 한 줄씩 읽는다. 영어 단어를 소문자로 통일한 뒤 단어가 나올 때마다 키는 단어, 값은 1인 결과를 한 줄 출력한다."],
    ["정규화", "교안의 [a-z]+는 연속된 영문 소문자를 추출한다. 대문자와 문장부호가 섞여도 같은 영문 단어를 같은 키로 보낼 수 있다. 숫자·한글·하이픈 등을 어떻게 셀지는 토큰 규칙을 바꾸면 달라진다."],
    ["탭 구분", "Python 문자열의 \\t는 실제 탭 한 글자다. cat -T에서 보이는 ^I는 탭 표시이고 코드나 데이터에 입력할 글자가 아니다."],
  ]},
  { id:"shuffle", title:"2.2 Partition → Shuffle → Sort", pages:"3", points:[
    ["Partition", "키를 기준으로 받을 Reducer를 정한다. Reducer가 여럿이어도 같은 키는 같은 곳으로 배정한다. 이번 실습은 출력 비교를 쉽게 하려고 Reducer를 하나로 지정한다."],
    ["Shuffle과 Sort", "Reducer 담당 파티션의 중간 결과를 여러 Mapper에서 가져오고, 키로 정렬·병합해 같은 키가 연속하도록 한다. 분산 실행에서는 일부 단계가 겹칠 수 있다."],
    ["로컬 sort", "한 컨테이너에서 정렬한 뒤 같은 키가 이웃하는 입력을 재현한다. 분산 실행의 파티션 배정이나 네트워크 전송은 Hadoop이 담당한다. 실제 Mapper 수는 입력 분할 규칙에 따른다."],
  ]},
  { id:"reduce", title:"2.3 Reduce · 키가 바뀔 때와 입력이 끝날 때", pages:"3", points:[
    ["누적", "정렬된 입력을 줄 단위로 읽어 같은 키의 값은 더하고, 새 키를 만나면 앞의 키와 합계를 출력한 뒤 새 합계를 시작한다."],
    ["마지막 키", "마지막 그룹 뒤에는 키 변경을 일으킬 다음 줄이 없다. 반복문이 끝난 뒤 누적한 그룹을 한 번 더 출력한다."],
    ["검산", "과일 예시는 Mapper의 1이 다섯 번 나오고 최종 결과가 apple 2, banana 2, orange 1이다. 최종 건수의 합은 Mapper가 내보낸 토큰 수 5와 같다."],
  ]},
  { id:"local", title:"3.1–3.2 클러스터 준비와 로컬 파이프라인", pages:"4–5", points:[
    ["준비 확인", "5주차는 Windows용 compose.windows.yaml 예시를 사용한다. Docker Client와 Server, 서비스 3개, Live DataNode 3개, RUNNING NodeManager 3개를 각각 확인한다. 기존 NameNode 볼륨을 유지한다."],
    ["실행 위치", "Windows PowerShell에서 Compose를 운영하고, hdfs1 컨테이너 안의 hadoop 계정 bash에서 실습한다. /home/hadoop/week05 같은 쓰기 가능한 실습 폴더를 사용한다."],
    ["쓰기 권한", "whoami, pwd, ls -ld ., test -w .로 사용자·현재 폴더·소유권·쓰기 가능 여부를 대조한다. root로 저장된 파일 문제가 있으면 실습 폴더만 소유권을 바로잡는다."],
    ["로컬 검증", "Mapper만 실행 → cat -T로 탭 확인 → sort로 키 순서 확인 → Reducer까지 실행. 로컬 파이프라인은 YARN에 제출되지 않는다."],
  ]},
  { id:"streaming", title:"3.3–3.4 분산 실행과 결과 검증", pages:"6", points:[
    ["입력 경로", "로컬 파일을 HDFS에 올리고 hdfs dfs -cat으로 내용을 확인한다. 동일 이름의 입력이 있으면 내용이 맞는지 먼저 확인한다."],
    ["실행과 출력", "같은 Mapper·Reducer를 run_wordcount.sh로 제출한다. Reducer는 한 개이고 출력 디렉터리는 실행마다 새 경로를 정한다."],
    ["검증", "YARN Applications의 작업 상태와 HDFS part-* 출력을 각각 확인하고 로컬 결과와 비교한다. -cat은 화면 출력, -get은 현재 환경의 로컬 파일로 복사한다."],
    ["제출", "결과 텍스트와 run-notes.md에 Hadoop·Python 버전, 입력·출력 경로, 로컬·분산 결과, YARN 상태를 기록한다. 컨테이너를 재생성하기 전에 Windows 쪽에도 사본을 보관한다."],
  ]},
  { id:"timing", title:"3.5–3.6 입력 규모와 처리 시간 비교", pages:"6–9", points:[
    ["같은 조건", "열 문장을 반복해 1만·10만·100만 행을 만든다. 생성 파일명과 HDFS 출력 경로는 실행별로 분리한다. wc -l로 행 수를, wc -c로 실제 바이트를 확인한다."],
    ["time -p", "real은 시작부터 종료까지의 경과 시간, user는 사용자 모드 CPU 시간, sys는 커널 모드 CPU 시간이다. 이 실습은 정상 완료된 실행의 real을 비교한다."],
    ["측정 범위", "스크립트의 real에는 제출·스케줄링·처리·HDFS 결과 읽기·화면 출력이 포함된다. YARN Applications의 작업 실행 시간은 별도 관측값이다. 입력 생성과 HDFS 업로드는 교안에서 타이머 실행 전에 수행한다."],
    ["해석", "같은 명령·클러스터·Reducer 수에서 비교한다. 같은 InputSplit 수가 유지되면 행이 10배 늘어도 Mapper 수가 같을 수 있다. 고정 비용과 병렬성 때문에 시간이 10배로 늘어난다고 단정할 수 없다."],
    ["기록 기준", "실패·노드 재시작 시의 real은 정상 실행과 비교하지 않고 원인을 따로 기록한다. 기본 측정 표에 제시된 값은 직접 측정할 항목이며, 더 큰 선택 입력은 용량과 소요 시간을 확인한 뒤 실행한다."],
  ]},
] as const;

export const week05Summary = [
  {term:"Mapper", meaning:"소문자 영문 토큰마다 단어와 1을 실제 탭으로 구분해 한 줄 출력한다."},
  {term:"Shuffle·Sort", meaning:"같은 키를 같은 Reducer로 보내고 연속되게 만든다. 로컬 sort는 정렬을 재현한다."},
  {term:"Reducer", meaning:"키가 바뀌면 이전 합계를 내보내고 입력 종료 뒤 마지막 그룹도 출력한다."},
  {term:"실행 증거", meaning:"로컬 출력과 HDFS part-*를 비교하고 YARN 분산 작업 상태를 확인한다."},
  {term:"벤치마크", meaning:"정상 완료된 real(초), 입력 행·바이트, 출력 경로, YARN 상태를 같은 조건에서 비교한다."},
];
