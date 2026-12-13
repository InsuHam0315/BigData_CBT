import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.CBT_BASE ?? "http://127.0.0.1:4173/BigData_CBT/";
const browser = await chromium.launch({ headless: true, channel: process.platform === "win32" ? "msedge" : undefined });

try {
  for (const width of [390, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 920 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("response", response => { if (response.status() >= 400) errors.push(response.url()); });
    const overflow = async () => assert.ok(await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth <= 1));

    await page.goto(base + "#/handouts");
    await page.getByRole("link", { name: "강의자료 보기", exact: true }).click();
    await page.waitForURL("**/#/handouts/late-notion");
    await page.getByRole("heading", { name: "노션 강의자료", level: 1, exact: true }).waitFor();
    const units = await page.locator("main .handout-grid a").evaluateAll(links => links.map(link => link.getAttribute("href")));
    assert.equal(units.length, 9);
    assert.equal(await page.locator(".late-notion-source-list li").count(), 10);
    await overflow();
    for (const path of units) {
      await page.goto(base + path);
      await page.getByRole("heading", { name: "Summary · 핵심 필기" }).waitFor();
      assert.ok(await page.locator(".late-notion-example table tbody tr").count() >= 2);
      const attachment = path.endsWith("/NTML");
      assert.equal(await page.getByRole("link", { name: attachment ? "첨부자료 CBT 풀기" : "종합 CBT 풀기" }).getAttribute("href"), attachment ? "#/cbt/late-notion-4" : "#/cbt/late-notion");
      await overflow();
    }
    await page.goto(base + "#/cbt/late-notion?unit=NT5");
    await page.waitForURL("**/#/handouts/late-notion/NT5");

    await page.goto(base + "#/cbt");
    await page.locator(".source-review:not([open]) > summary").click();
    await page.getByRole("main").getByRole("link", { name: /노션 CBT/ }).click();
    await page.getByRole("main").getByRole("heading", { name: "노션 CBT", exact: true }).waitFor();
    assert.equal(await page.locator(".final-round-grid article").count(), 4);
    await page.getByText("출제에 사용한 PDF 10개", { exact: true }).click();
    assert.equal(await page.locator(".late-notion-catalog details li").count(), 10);
    await overflow();

    await page.getByRole("link", { name: "1회차 선택" }).click();
    await page.getByRole("checkbox", { name: "선지 순서 섞기" }).uncheck();
    await page.getByRole("button", { name: "연습 시작" }).click();
    await page.getByText("N26R01Q01", { exact: true }).waitFor();
    await page.locator('.choices input[value="A"]').click();
    await page.locator('.choice.selected input[value="A"]:checked').waitFor();
    await page.getByRole("button", { name: "답안 확인" }).click();
    await page.locator(".choice-incorrect").waitFor();
    await page.locator(".choice-correct").waitFor();
    assert.match(await page.locator(".explanation .sources").innerText(), /타이타닉.*p2, 10/);
    await page.getByRole("link", { name: /연결 강의.*타이타닉/ }).click();
    await page.locator("#NT5").getByRole("link",{name:/관련 수업 필기/}).click();
    await page.getByRole("heading", { name: /타이타닉 EDA와 생존 예측/ }).waitFor();
    assert.match(page.url(), /#\/handouts\/late-notion\/NT5$/);
    const sourceCharts = page.locator(".late-notion-figures img");
    assert.equal(await sourceCharts.count(), 4);
    for (const chart of await sourceCharts.all()) {
      await chart.scrollIntoViewIfNeeded();
      await chart.evaluate(image => image.decode());
    }
    await page.getByRole("button", { name: "읽기 완료", exact: true }).click();
    await page.getByRole("button", { name: "읽기 완료 해제", exact: true }).waitFor();
    await overflow();
    await page.getByRole("link", { name: "이어서 풀기", exact: true }).click();
    await page.locator(".choice-incorrect").waitFor();
    await page.reload();
    await page.locator(".choice-incorrect").waitFor();
    await page.getByRole("button", { name: "다음", exact: true }).click();
    await page.getByText("N26R01Q02", { exact: true }).waitFor();
    await page.getByRole("img", { name: "X와 Y의 산점도 · 연습용" }).waitFor();
    await overflow();

    if (width < 1200) await page.getByRole("button", { name: "문제 번호", exact: true }).click();
    await page.getByRole("button", { name: /전체 제출/ }).click();
    await page.getByRole("link", { name: "같은 회차 다시 풀기" }).waitFor();
    assert.equal(await page.getByRole("link", { name: "같은 회차 다시 풀기" }).getAttribute("href"), "#/cbt/late-notion-1");
    await page.getByRole("link", { name: "노션 CBT 회차 선택" }).click();
    await page.getByRole("link", { name: "2회차 선택" }).click();
    await page.getByRole("checkbox", { name: "문제 순서 섞기" }).check();
    await page.getByRole("checkbox", { name: "선지 순서 섞기" }).check();
    await page.getByRole("button", { name: "연습 시작" }).click();
    const actualOrder = [];
    for (let position = 1; position <= 24; position++) {
      await page.waitForFunction(i => document.querySelector(".quiz-navigation strong")?.textContent === `${i} / 24`, position);
      actualOrder.push(await page.locator(".question-panel .tags .tag").first().innerText());
      if (position < 24) await page.getByRole("button", { name: "다음", exact: true }).click();
    }
    const defaultOrder = Array.from({ length: 24 }, (_, i) => `N26R02Q${String(i + 1).padStart(2, "0")}`);
    assert.deepEqual([...actualOrder].sort(), defaultOrder);
    assert.notDeepEqual(actualOrder, defaultOrder);
    await page.reload();
    await page.getByText(actualOrder.at(-1), { exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log(`November Notion CBT passed at ${width}px`);
    await context.close();
  }
} finally {
  await browser.close();
}
