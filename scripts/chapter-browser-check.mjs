import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';

const base=process.env.CBT_BASE??"http://127.0.0.1:4173/BigData_CBT/";
const browser=await chromium.launch({headless:true,channel:process.platform==='win32'?'msedge':undefined});
await mkdir('test-results',{recursive:true});
try {
  for (const width of [390,1440]) {
    const page=await browser.newPage({viewport:{width,height:950},reducedMotion:'reduce'});
    page.setDefaultTimeout(10000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'#/lessons');
    await page.locator('.chapter-cards').waitFor();
    assert.equal(await page.locator('.chapter-card').count(),12);
    assert.equal(await page.locator('.chapter-card li').count(),41);
    assert(!/보충 강의|A~H 장별/.test(await page.locator('.sidebar-nav').textContent()));
    const search=page.locator('.chapter-search input');
    await search.fill('Combiner');
    await page.locator('.chapter-card a[href="#/lessons/W06"]').click();
    await page.locator('#W06').waitFor();
    await page.screenshot({path:`test-results/integrated-${width}.png`});
    for(const [chapter,ids] of Object.entries({I:['W03','NT5','NT52','NTML','NT61'],J:['W04','NT9','NTH'],K:['W05','NT92','W06'],L:['NTS','NT121']})){
      await page.goto(base+'#/lessons/chapter/'+chapter);
      await page.locator('#'+ids[0]).waitFor();
      assert.deepEqual(await page.locator('.chapter-unit').evaluateAll(ls=>ls.map(l=>l.id)),ids);
      assert.equal(await page.locator('.lesson-body-section').count(),await page.locator('.lesson-body-section>.source-page').count());
      assert.equal(await page.locator('.self-check-item').count(),2*ids.length);
      assert.equal(await page.locator('.lesson-summary').count(),ids.length);
      await page.locator('details.lesson-additional, details.chapter-practice').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
      for(const id of ids)assert(await page.locator('#'+id+' .notebook-blocks .note-table table').count()>0);
      assert.equal(await page.locator('.chapter-practice table').count(),ids.filter(id=>id.startsWith('W')).length);
      assert.equal(await page.locator('.lesson-terms table').count(),ids.length);
      assert.equal(await page.locator('.lesson-additional pre').count(),ids.length);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
      await page.getByRole('button',{name:"장 전체 읽기 완료",exact:true}).click();
      await page.getByRole('button',{name:"장 전체 읽기 완료 해제",exact:true}).waitFor();
      await page.reload();
      await page.getByRole('button',{name:"장 전체 읽기 완료 해제",exact:true}).waitFor();
      assert.equal(await page.locator('.chapter-unit-progress').getByRole('button',{name:/해제/}).count(),ids.length);
      await page.getByRole('link',{name:/이 장 문제 연습/}).click();
      await page.locator('.setup h2').waitFor();
      assert(parseInt(await page.locator('.setup h2').innerText())>0);
    }
    await page.goto(base+'#/lessons/FN3');
    await page.locator('#FN3[open] ol a').nth(4).click();
    await page.locator('#FN3-4 .final-code summary').click();
    await page.locator('#FN3-4 pre').waitFor();
    await page.goto(base+'#/review');
    await page.locator('.review-card').first().waitFor();
    assert.equal(await page.locator('.review-card').count(),12);
    assert.deepEqual(errors,[]);
    console.log(width,'12 chapters, 41 units, chapter practice, saved progress and textbook navigation OK');
    await page.close();
  }
} finally {
  await browser.close();
}
