import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.CBT_BASE ?? "http://127.0.0.1:4173/BigData_CBT/";
const browser = await chromium.launch({ headless: true, channel: process.platform === "win32" ? "msedge" : undefined });
try {
  for (const width of [390, 1440]) {
    const context = await browser.newContext({viewport:{width,height:920}, reducedMotion:"reduce"});
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(base + "#/");
    await page.getByRole("heading", {name:"기말고사 대비",exact:true}).waitFor();
    assert.equal(await page.locator("#nav-home").count(),0);
    await page.goto(base+"#/finals");
    await page.waitForURL("**/#/");
    await page.getByRole("link", {name:"3주차 강의자료·필기 열기"}).click();
    await page.getByRole("heading", {name:"Summary · 핵심 필기"}).waitFor();
    await page.getByRole("button", {name:"읽기 완료",exact:true}).click();
    await page.getByRole("button", {name:"읽기 완료 해제",exact:true}).waitFor();
    await page.getByRole("link", {name:"3주차 CBT 풀기"}).click();
    await page.getByRole("checkbox", {name:"선지 순서 섞기"}).uncheck();
    await page.getByRole("button", {name:"연습 시작",exact:true}).click();
    await page.getByText("W03P01",{exact:true}).waitFor();
    await page.locator('.choices input[value="A"]').click();
    await page.locator('.choice.selected input[value="A"]:checked').waitFor();
    await page.getByRole("button",{name:"답안 확인",exact:true}).click();
    await page.locator(".choice-incorrect").waitFor();
    await page.getByRole("link",{name:/연결 강의.*분석 환경/}).click();
    await page.waitForURL("**/#/lessons/E2");
    await page.locator("#E2").getByRole("heading",{name:/데이터와 노트북의 출처 확인/}).waitFor();
    await page.getByRole("link",{name:"이어서 풀기",exact:true}).click();
    await page.locator(".choice-incorrect").waitFor();
    if (width < 1200) await page.getByRole("button",{name:"문제 번호",exact:true}).click();
    await page.getByRole("button",{name:/전체 제출/}).click();
    const retake = page.getByRole("link",{name:"같은 회차 다시 풀기",exact:true});
    await retake.waitFor();
    assert.equal(await retake.getAttribute("href"),"#/finals/week03-practice");
    await page.getByRole("main").getByRole("link",{name:"오답노트",exact:true}).click();
    await page.locator(".wrong-card").getByText("W03P01",{exact:true}).waitFor();

    await page.goto(base + "#/finals/week03-mock");
    await page.getByRole("button",{name:"모의고사 시작",exact:true}).click();
    await page.getByText("W03M01",{exact:true}).waitFor();
    assert.match(await page.locator(".quiz-header .timer").innerText(),/1[12]:\d\d/);
    await page.goto(base + "#/finals");
    await page.getByRole("link",{name:"4주차 강의자료·필기 열기",exact:true}).click();
    await page.getByRole("heading",{name:"하둡의 원리와 분산 파일시스템 실습환경",exact:true}).waitFor();
    const figures = page.locator(".week03-example figure img");
    assert.equal(await figures.count(),3);
    for (const figure of await figures.all()) {
      await figure.scrollIntoViewIfNeeded();
      assert(await figure.evaluate(async element => { await element.decode(); return element.naturalWidth > 900; }));
    }
    await page.getByRole("link",{name:"3·4주차 종합 CBT 풀기"}).click();
    await page.getByRole("button",{name:"연습 시작",exact:true}).click();
    await page.getByText("W03P01",{exact:true}).waitFor();
    assert.equal(await page.locator(".choices input").count(),4);
    await page.getByRole("button",{name:"다음",exact:true}).click();
    await page.getByText("W04P01",{exact:true}).waitFor();
    assert.equal(await page.locator(".choices input").count(),4);
    await page.goto(base + "#/finals/weeks03-04-mock");
    await page.getByRole("button",{name:"모의고사 시작",exact:true}).click();
    await page.getByText("W03M01",{exact:true}).waitFor();
    assert.match(await page.locator(".quiz-header .timer").innerText(),/2[34]:\d\d/);
    await page.goto(base + "#/finals");
    await page.getByRole("link",{name:"5주차 강의자료·필기 열기",exact:true}).click();
    await page.getByRole("heading",{name:"Hadoop Streaming으로 WordCount 실행",exact:true}).waitFor();
    await page.getByRole("heading",{name:"Summary · 핵심 필기"}).waitFor();
    const shuffleFigure = page.getByRole("img",{name:/두 Mapper의 중간 결과/});
    await shuffleFigure.scrollIntoViewIfNeeded();
    assert(await shuffleFigure.evaluate(async element => { await element.decode(); return element.naturalWidth > 600; }));
    await page.getByRole("link",{name:"3~5주차 종합 CBT 풀기",exact:true}).click();
    await page.getByRole("button",{name:"연습 시작",exact:true}).click();
    await page.getByText("W03P01",{exact:true}).waitFor();
    await page.getByRole("button",{name:"다음",exact:true}).click();
    await page.getByText("W04P01",{exact:true}).waitFor();
    await page.getByRole("button",{name:"다음",exact:true}).click();
    await page.getByText("W05P01",{exact:true}).waitFor();
    assert.equal(await page.locator(".choices input").count(),4);
    await page.locator('.choices input[value="B"]').click();
    await page.locator('.choice.selected input[value="B"]:checked').waitFor();
    await page.getByRole("button",{name:"답안 확인",exact:true}).click();
    await page.locator(".choice-correct").waitFor();
    await page.getByRole("link",{name:/연결 강의.*WordCount/}).click();
    await page.waitForURL("**/#/lessons/W05");
    await page.locator("#W05").getByRole("link",{name:/관련 수업 필기/}).click();
    await page.waitForURL("**/#/handouts/web-week-05");
    await page.goto(base + "#/finals/weeks03-05-mock");
    await page.getByRole("button",{name:"모의고사 시작",exact:true}).click();
    await page.getByText("W03M01",{exact:true}).waitFor();
    assert.match(await page.locator(".quiz-header .timer").innerText(),/3[56]:\d\d/);
    await page.goto(base + "#/handouts/environment?page=2");
    await page.getByRole("navigation",{name:"기말고사 자료 바로가기"}).getByRole("link",{name:"6주차 웹 교안",exact:true}).click();
    await page.getByRole("heading",{name:"맵리듀스 프로그래밍",exact:true}).waitFor();
    await page.getByRole("heading",{name:"Summary · 핵심 필기"}).waitFor();
    assert.equal(await figures.count(),4);
    for (const figure of await figures.all()) {
      await figure.scrollIntoViewIfNeeded();
      assert(await figure.evaluate(async element => { await element.decode(); return element.naturalWidth > 900; }));
    }
    await page.getByRole("link",{name:"3~6주차 종합 CBT 풀기",exact:true}).click();
    await page.getByRole("heading",{name:/4지선다 32문항/}).waitFor();
    await page.getByRole("button",{name:"연습 시작",exact:true}).click();
    for (const week of ["03", "04", "05", "06"]) {
      await page.getByText("W" + week + "P01",{exact:true}).waitFor();
      assert.equal(await page.locator(".choices input").count(),4);
      if (week !== "06") await page.getByRole("button",{name:"다음",exact:true}).click();
    }
    await page.locator('.choices input[value="B"]').click();
    await page.getByRole("button",{name:"답안 확인",exact:true}).click();
    await page.locator(".choice-correct").waitFor();
    await page.getByRole("link",{name:/연결 강의.*맵리듀스/}).click();
    await page.waitForURL("**/#/lessons/W06");
    await page.locator("#W06").getByRole("link",{name:/관련 수업 필기/}).click();
    await page.waitForURL("**/#/handouts/web-week-06");
    await page.goto(base + "#/finals");
    await page.getByRole("link",{name:"6주차 강의자료·필기 열기",exact:true}).waitFor();
    await page.getByRole("main").getByRole("link",{name:/전 범위 종합 모의고사/}).click();
    await page.locator(".source-review:not([open]) > summary").click();
    await page.getByRole("link",{name:/3~6주차 종합 모의고사/}).click();
    await page.getByRole("heading",{name:/4지선다 32문항.*48분/}).waitFor();
    await page.getByRole("button",{name:"모의고사 시작",exact:true}).click();
    for (const week of ["03", "04", "05", "06"]) {
      await page.getByText("W" + week + "M01",{exact:true}).waitFor();
      if (week !== "06") await page.getByRole("button",{name:"다음",exact:true}).click();
    }
    assert.match(await page.locator(".quiz-header .timer").innerText(),/4[78]:\d\d/);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth<=1));
    assert.deepEqual(errors,[]);
    await context.close();
    console.log(`Finals study flow passed at ${width}px`);
  }
} finally {
  await browser.close();
}
