const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({timezoneId:"Europe/Madrid", viewport:{width:390,height:800}});
    await page.goto(process.env.APP_URL+"?nosplash");
    await page.waitForFunction(()=>typeof reviewPlan==="function");
    const result = await page.evaluate(()=>{
      const stamp = d => new Date(2026,2,28+d,12).getTime(); // Cambio de hora
      const p=DATA.problems[0], draw=pool(1,4)[0];
      const add=(d,errs,hints)=>st.log.push({ts:stamp(d),id:p.id,w:p.w,l:p.l,errs,hints});
      const check=d=>reviewPlan(stamp(d)).due.length;
      add(0,0,0);
      const timeline=[check(0)];
      add(0,0,1);
      timeline.push(check(0));
      for(const d of [0,1,4,11,25]){
        timeline.push(check(d));
        add(d,0,0);
        add(d,0,0);
        timeline.push(check(d));
      }
      timeline.push(check(60));
      add(61,1,0); add(61,0,0); add(62,0,0); add(63,0,2);
      const reset=check(63);
      st.log=[];
      add(0,0,1);add(1,0,2);
      const score=skill(p.w,p.l);
      const hintText=reviewSummary(reviewPlan(stamp(1)));
      add(1,0,0);
      const tomorrow=reviewSummary(reviewPlan(stamp(1)));
      const spaced=reviewSummary(reviewPlan(stamp(2)));
      st.log=[{id:draw.id,w:1,errs:1,ts:Date.now()},{id:"ausente",errs:1}];
      const ids=review().map(q=>q.id);
      const first=st.cur;
      addStu("Segundo");
      const other=review().length;
      swStu(first);
      const restored=review().map(q=>q.id);
      st.log=DATA.problems.slice(0,7).map((q,i)=>({id:q.id,w:q.w,l:q.l,ts:Date.now(),errs:i%2,hints:1}));
      save();go("home");
      return {timeline,reset,score,hintText,tomorrow,spaced,ids,draw:draw.id,other,restored};
    });
    assert.deepEqual(result.timeline,[0,1,1,0,1,0,1,0,1,0,1,0,0]);
    assert.equal(result.reset,1);
    assert.match(result.hintText,/pistas/);
    assert.match(result.tomorrow,/mañana/);
    assert.match(result.spaced,/espaciado/);
    assert.equal(result.score,0.25);
    assert.deepEqual(result.ids,[result.draw]);
    assert.equal(result.other,0);
    assert.deepEqual(result.restored,result.ids);
    await page.reload();
    await page.waitForFunction(()=>typeof reviewPlan==="function");
    assert.equal(await page.evaluate(()=>review().length),7);
    await page.evaluate(()=>go("home"));
    await page.click(".hm [data-rev]");
    assert.equal(await page.evaluate(()=>P.length),5);
    console.log("Repaso, calendario, autonomía, perfiles y recarga correctos");
  } finally { await browser.close() }
})();
