async page => {
 const checks=[];const check=(v,label)=>{if(!v)throw Error(label);checks.push(label);};
 const base='http://127.0.0.1:3000';
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const width of [375,768,1024,1440]){
  await page.setViewportSize({width,height:1000});
  await page.goto(base+'/');
  await page.getByRole('button',{name:'Try a sample',exact:true}).waitFor();
  await page.screenshot({path:`docs/screenshots/production/final-hero-${width}.png`});
  await page.getByRole('button',{name:'Get started',exact:true}).click();
  await page.getByRole('heading',{name:'What are you curious about?',exact:true}).waitFor();
  await page.screenshot({path:`docs/screenshots/production/final-import-${width}.png`,fullPage:true});
  await page.getByRole('button').filter({hasText:'The gene that switches'}).click();
  await page.locator('.scene-node[data-node-id="n1"]').waitFor({state:'visible'});
  await page.getByLabel('Explore a step',{exact:true}).selectOption('1');
  await page.locator('.node-details h2').waitFor();
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'animated workspace no overflow '+width);
  const label=page.locator('.scene-node[data-node-id="n2"]');
  check(await label.isVisible(),'selected concept visible '+width);
  await page.screenshot({path:`docs/screenshots/production/final-animated-${width}.png`,fullPage:true});
  await page.getByText('Connections and their evidence',{exact:true}).click();
  await page.screenshot({path:`docs/screenshots/production/final-evidence-${width}.png`,fullPage:true});
  await page.getByRole('button',{name:'Ask about this',exact:true}).click();
  await page.getByLabel('Your question',{exact:true}).fill('What are the limitations of this gene-expression model?');
  await page.getByLabel('Your question',{exact:true}).focus();
  await page.screenshot({path:`docs/screenshots/production/final-chat-${width}.png`,fullPage:true});
  await page.getByRole('button',{name:'Send question',exact:true}).click();
  await page.getByRole('alert').filter({hasText:'awaiting configuration'}).waitFor();
  await page.screenshot({path:`docs/screenshots/production/final-error-${width}.png`,fullPage:true});
  await page.getByRole('button',{name:'Check yourself',exact:true}).click();
  await page.getByRole('button',{name:'B In the active state',exact:true}).click();
  await page.screenshot({path:`docs/screenshots/production/final-quiz-${width}.png`,fullPage:true});
  check((await page.locator('.quiz-feedback').first().textContent()).includes('That follows'),'quiz feedback rendered '+width);
 }
 // A smaller viewport approximates available space above a mobile virtual keyboard;
 // it is not a claim of real-device keyboard testing.
 await page.setViewportSize({width:375,height:500});
 await page.goto(base+'/#paper/gene-switch');
 await page.getByRole('navigation',{name:'Workspace areas'}).getByRole('button',{name:'Learn',exact:true}).click();
 await page.getByRole('button',{name:'Chat',exact:true}).click();
 await page.getByLabel('Your question',{exact:true}).fill('A long independent question that remains editable when the keyboard reduces available space.');
 await page.getByLabel('Your question',{exact:true}).focus();
 await page.getByRole('button',{name:'Send question',exact:true}).scrollIntoViewIfNeeded();
 await page.screenshot({path:'docs/screenshots/production/final-chat-short-375.png'});
 check(await page.getByRole('button',{name:'Send question',exact:true}).isVisible(),'composer send remains reachable in short viewport');
 return {passed:checks.length,checks,visualReview:'Screenshots saved for subsequent inspection; keyboard viewport is an approximation.'};
}
