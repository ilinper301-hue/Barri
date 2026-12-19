const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.setDefaultTimeout(4500);
  await page.goto(process.env.APP_URL+"?nosplash");
  await page.evaluate(()=>{st.name="Ana";st.ap={cp:"off",nr:"off"};save();go("home")});
  const start=()=>page.click('[data-act="msStart"]');
  assert.equal(await page.locator(".ms-stages i").count(),5);
  await start();
  assert.equal(await page.locator(".ms-example").count(),1);
  await page.click('[data-a="go1"]');
  await page.click('[data-a="hint"]');
  const first=await page.evaluate(()=>[P[S.i].id,S.step,S.hints,S.fill]);
  assert.equal(first[1],1);
  await page.reload();
  await start();
  assert.deepEqual(await page.evaluate(()=>[P[S.i].id,S.step,S.hints,S.fill]),first);
  await page.evaluate(()=>{S.step=3;finish()});
  await page.click('[data-a="next"]');
  await page.click('[data-a="exit"]');
  await page.evaluate(()=>go("home"));
  assert.equal(await page.locator(".ms-stages .solved").count(),1);
  const old=await page.evaluate(()=>{const id=st.cur;addStu("Leo");go("home");return id});
  assert.equal(await page.locator(".ms-stages .solved").count(),0);
  await page.evaluate(()=>go("tutor",{tab:"u"}));
  for(const [id,v] of [["msTime","5"],["msCount","3"],["msWorld","2"],["msChallenge","0"]])await page.selectOption("#"+id,v);
  assert.deepEqual(await page.evaluate(()=>{const m=dailyPlan();return [m.w,m.ids.length,m.challenges,st.mPrefs.mins]}),[2,3,0,5]);
  await page.selectOption("#msOn","0");
  await page.evaluate(()=>go("home"));
  assert.equal(await page.locator(".mission").count(),0);
  await page.evaluate(id=>{swStu(id);go("home")},old);
  await start();
  assert.equal(await page.evaluate(()=>S.i),1);
  for(let i=1;i<5;i++){
   await page.evaluate(()=>{S.step=3;finish()});
   await page.click('[data-a="next"]');
  }
  assert.deepEqual(await page.evaluate(()=>[st.mission.done,st.mission.solo,S.fin]),[5,4,true]);
  await page.evaluate(()=>{S.on=false;go("home")});
  assert.equal(await page.locator(".mission [data-go=adv]").count(),1);
  assert.deepEqual(await page.evaluate(()=>{
   const restored=cleanAll(JSON.parse(JSON.stringify(st)));
   st.mission.date--;
   const m=dailyPlan();
   return [restored.mission.done,m.done,m.reviews,m.ids[0]===st.log[0].id]
  }),[5,0,1,true]);
  const scenarios=await page.evaluate(()=>{
   const bank=pool(1,1);
   const plan=(count,errs)=>{
    st.mission=null;
    st.solved={};
    st.log=bank.slice(0,count).map(p=>({id:p.id,w:p.w,l:p.l,errs,hints:0,ts:Date.now()}));
    const m=dailyPlan();
    return [m.reviews,m.challenges,new Set(m.ids).size]
   };
   return [plan(2,3),plan(6,1),plan(3,0),plan(1,1)]
  });
  assert.deepEqual(scenarios,[[2,0,5],[3,0,5],[0,2,5],[1,1,5]]);
  assert.deepEqual(errors,[]);
  console.log("Misión, reanudación, cambios de perfil, ajustes y día siguiente correctos");
 }finally{await browser.close()}
})();
