async page => {
 const checks=[];const check=(v,label)=>{if(!v)throw Error(label);checks.push(label);};
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('http://127.0.0.1:3000/#paper/ai-science');
 await page.getByRole('button',{name:'Chat',exact:true}).click();
 let calls=0;
 await page.route('**/api/chat',async route=>{
  calls++;const body=route.request().postDataJSON();
  await new Promise(r=>setTimeout(r,500));
  const s=body.paper.segments[0];
  const unsupported=body.question.includes('unseen');
  await route.fulfill({json:{answer:{claims:[unsupported?{kind:'limitation',text:'Test fixture: this is not stated in supplied passages.',references:[]}:{kind:'paper',text:'Test fixture: begin by framing the scientific question.',references:[{segmentId:s.id,quote:'first frame your scientific questions'}]}]},coverage:[s.id]}});
 });
 await page.getByLabel('Your question',{exact:true}).fill('Explain the first step (controlled test fixture).');
 await page.getByRole('button',{name:'Send question',exact:true}).click();
 await page.getByLabel('Your question',{exact:true}).press('Enter');
 await page.locator('.exchange').waitFor();
 check(calls===1,'duplicate submits suppressed');
 check((await page.locator('.exchange').textContent()).includes('Source quote found'),'structured test answer resolves source');
 await page.getByLabel('Your question',{exact:true}).fill('What happens in the unseen experiment?');
 await page.getByRole('button',{name:'Send question',exact:true}).click();
 await page.getByText('Test fixture: this is not stated in supplied passages.',{exact:true}).waitFor();
 checks.push('unsupported answer UI displays limitation (fixture, not live validation)');
 await page.unroute('**/api/chat');
 let release;
 await page.route('**/api/chat',async route=>{await new Promise(r=>release=r);try{await route.fulfill({json:{answer:{claims:[{kind:'limitation',text:'STALE FIXTURE MUST NOT APPEAR',references:[]}]},coverage:[]}});}catch{}});
 await page.getByLabel('Your question',{exact:true}).fill('A question to cancel');
 await page.getByRole('button',{name:'Send question',exact:true}).click();
 await page.getByRole('button',{name:'Cancel',exact:true}).click();
 if(release)release();
 check(await page.getByLabel('Your question',{exact:true}).inputValue()==='A question to cancel','cancellation preserves input');
 check(await page.getByText('STALE FIXTURE MUST NOT APPEAR',{exact:true}).count()===0,'cancelled response ignored');
 await page.getByRole('button',{name:'Send question',exact:true}).click();
 await page.getByRole('button',{name:'New paper',exact:true}).click();
 await page.getByRole('button').filter({hasText:'The gene that switches'}).click();
 if(release)release();
 await page.getByRole('button',{name:'Chat',exact:true}).click();
 check(await page.locator('.exchange').count()===0,'stale response cannot cross papers');
 await page.unroute('**/api/chat');
 await page.getByRole('button',{name:'New paper',exact:true}).click();
 await page.getByRole('button',{name:'Upload PDF',exact:true}).click();
 for(const [name,message]of [['encrypted','Encrypted'],['scanned','readable text'],['malformed','Malformed']]){
  await page.locator('#pdf-file').setInputFiles(`E:/PaperAlive/tests/fixtures/${name}.pdf`);
  await page.getByRole('button',{name:'Review extracted text',exact:true}).click();
  await page.getByRole('alert').filter({hasText:message}).waitFor();
  checks.push(`${name} PDF has recoverable UI error`);
 }
 await page.screenshot({path:'docs/screenshots/import-error-1440.png',fullPage:true});
 return {passed:checks.length,checks};
}
