import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = process.env.CBT_BASE ?? 'http://127.0.0.1:4173/BigData_CBT/';
const browser = await chromium.launch({headless:true, channel:process.platform === 'win32' ? 'msedge' : undefined});
try {
  for (const width of [390,1440]) {
    const page = await browser.newPage({viewport:{width,height:950}, reducedMotion:"reduce"});
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror",e=>errors.push(e.message));
    await page.goto(base+'#/archive');
    const main = page.getByRole('main');
    await main.getByRole('heading',{name:/중간부터 기말까지/}).waitFor();
    const nav = page.locator('.sidebar-nav');
    assert(!/보관함|이전 자료/.test(await nav.textContent()));
    await main.getByRole('link',{name:"5주차 첨부 · 머신러닝",exact:true}).click();
    await page.locator("#NTML").getByRole("link",{name:/관련 수업 필기/}).click();
    await page.waitForURL('**/#/handouts/late-notion/NTML');
    await main.getByRole('heading',{name:/5주차 첨부 · 빅데이터 분석과 머신러닝/}).waitFor();
    assert.equal(await main.locator('a[href*=".pdf"]').count(),0);
    await main.getByRole('button',{name:"읽기 완료",exact:true}).click();
    await main.getByRole('button',{name:"읽기 완료 해제"}).waitFor();
    await page.goto(base+"#/records?view=progress");
    await page.locator('.progress-row').first().waitFor();
    assert.equal(await page.locator('.progress-row').count(),48);
    await page.locator('.progress-row').filter({hasText:'개체명·관계 추출'}).filter({hasText:'읽기 완료'}).getByRole("link").click();
    await page.locator("#NTML").getByRole("link",{name:/관련 수업 필기/}).click();
    await main.getByRole('link',{name:"첨부자료 CBT 8문항"}).click();
    const papers = Array.from({length:5}, (_, i) => {
      const suffix = i ? "-" + (i+1) : "";
      return [["cbt/all-practice"+suffix,40],["mock/all-mock"+suffix,40]];
    }).flat();
    for (const [url,count] of [["cbt/late-notion-4",8],...papers]) {
      const exam = url.startsWith("mock");
      if (count === 40) {
        await page.goto(base+"#/"+url.split("/")[0]);
        await main.locator(".whole-links").waitFor();
        assert.equal(await main.locator(".whole-links a").count(),5);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
        await main.locator('a[href="#/'+url+'"]').click();
      }
      await page.waitForURL('**/#/'+url);
      if (count === 40) {
        await main.getByRole("heading", {name: exam ? /40문항 · 60분/ : /40문항 · 시간 제한 없음/}).waitFor();
        assert.equal(await main.locator('nav a[aria-current="page"]').getAttribute("href"),"#/"+url);
      }
      await main.getByRole('button',{name:exam?"모의고사 시작":"연습 시작",exact:true}).click();
      await page.locator(".question-heading").waitFor();
      assert.equal(await page.locator(".palette button").count(),count);
      if (count===8) await main.getByText("N26R04Q01",{exact:true}).waitFor();
      for(const n of count===8?[1,8]:[1,16,25,33,40]) {
        if(n!==1){
          if(width<1200) await page.getByRole("button",{name:"문제 번호",exact:true}).click();
          await page.locator(".palette button").nth(n-1).click();
          await page.waitForFunction(num => document.querySelector(".quiz-navigation strong")?.textContent.startsWith(num+" /"),n);
        }
        assert.equal(await page.locator('.choices input').count(),4);
        await page.locator('.choices input').first().click();
        await page.locator('.choice.selected').waitFor();
        await page.getByRole('button',{name:'답안 확인',exact:true}).click();
        await page.locator('.choice-correct').first().waitFor();
      }
      await page.reload();
      await page.locator('.choice-correct').first().waitFor();
      if(width<1200) await page.getByRole("button",{name:"문제 번호",exact:true}).click();
      await page.getByRole('button',{name:/전체 제출/}).click();
      const again=main.getByRole("link",{name:"같은 회차 다시 풀기",exact:true});
      await again.waitFor();
      assert.equal(await again.getAttribute("href"),"#/"+url);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
      if (count===40) {
        await page.goto(base+"#/"+url.split("/")[0]);
        await main.locator('a[href="#/'+url+'"]').getByText(/최근 [0-9]+점/).waitFor();
      }
      console.log(width,url,"grading, reload, retake OK");
    }
    for(const section of ['cbt','mock']){
      await page.goto(base+'#/'+section+'/mock-1');
      await page.waitForURL('**/#/'+section);
      await main.locator('.whole-links').waitFor();
      assert.equal(await nav.locator('a[href^="#/'+section+'/"]').count(),0);
      assert.equal(await main.locator('.whole-links a').count(),5);
      const review=main.locator('.source-review');
      assert.equal(await review.getAttribute('open'),null);
      await review.locator('summary').click();
      await review.locator('.catalog-links a').first().waitFor();
      assert.equal(await review.locator('.catalog-links a').count(),section==='cbt'?13:9);
      assert(!/사례형|자료 해석 · A~H/.test(await main.innerText()));
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
    }
    await page.goto(base+'#/wrong');
    await page.locator('.wrong-card').getByText("N26R04Q02",{exact:true}).first().waitFor();
    assert.deepEqual(errors,[]);
    await page.close();
  }
} finally {
  await browser.close();
}
