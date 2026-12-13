export const codeExamples: Record<string, { page: number; code: string; note: string }> = {
  'FN3-2': {page:15, code:`from pathlib import Path
import pandas as pd
raw = Path("data/raw/netflix_titles.csv")
df = pd.read_csv(raw, dtype={"show_id": "string"})
print(df.shape)  # (7787, 12)
print(df.head(3)[["show_id", "type", "title", "duration"]])
print(df["show_id"].isna().sum())
print(df["show_id"].duplicated().sum())
missing = pd.DataFrame({
    "missing_n": df.isna().sum(),
    "missing_pct": (df.isna().mean() * 100).round(1),
}).sort_values("missing_n", ascending=False)`, note:'PDF 코드 발췌. shape는 행·열, sum은 결측 수, mean×100은 결측 비율이다. 같은 이름의 다른 파일은 결과가 다를 수 있다.'},
  'FN3-3': {page:16, code:`from netflix_pipeline import prepare, normalize_multi_values
clean = prepare(df)
genres = normalize_multi_values(clean, "listed_in")
print(clean[["type", "duration", "duration_value", "duration_unit"]].head(3))
print(len(genres), genres["show_id"].nunique())`, note:'PDF 코드 발췌. 수업 제공 netflix_pipeline.py가 필요한 예시다. 이 페이지에서 실행하는 실습이 아니다. 기대 관계/작품 수는 17071/7787이다.'},
  'FN3-4': {page:16, code:`type_n = clean["type"].value_counts()
type_pct = (type_n / len(clean) * 100).round(1)
print(pd.DataFrame({"건수": type_n, "전체 대비 %": type_pct}))
movies = clean.loc[
    clean["type"].eq("Movie") & clean["duration_unit"].eq("min"),
    "duration_value",
].dropna().astype(float)
print(movies.agg(["count", "mean", "median", "min", "max"]))
print(movies.quantile([0.25, 0.75]))
movies.plot.hist(bins=30, title="영화 상영시간 분포")`, note:'PDF p16–17의 코드 발췌를 한 블록으로 모았다. 유형 비율의 분모는 전체 clean, 영화 길이 통계의 대상은 Movie·min·비결측이다.'},
  'FN3-5': {page:17, code:`genre_rating = genres.merge(clean[["show_id", "rating"]], on="show_id", how="left")
table = pd.crosstab(
    genre_rating["value"], genre_rating["rating"].fillna("Missing")
)
top = table.loc[table.sum(axis=1).nlargest(5).index]
row_pct = top.div(top.sum(axis=1), axis=0).mul(100).round(1)`, note:'PDF 코드 발췌. 먼저 장르 관계 수 상위 5개를 고른다. 행 합으로 나누면 장르 안의 등급 구성비다. Missing을 실제 관람 등급으로 읽지 않는다.'},
  'FN3-6': {page:18, code:`annual = (
    clean.dropna(subset=["added_year"])
    .groupby("added_year")
    .size()
    .rename("카탈로그에 남아 있는 등록 건수")
)
print(annual.loc[2017:2021])
annual.plot.line(marker="o", title="현재 스냅샷의 등록 연도별 작품 수")`, note:'PDF 코드 발췌. 등록 연도 결측을 뺀 뒤 작품 행을 센다. 과거에 삭제된 작품과 2021년 부분 관측의 한계를 함께 읽는다.'},
};
