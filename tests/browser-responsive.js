async page => {
 const checks=[];
 const check=(v,label)=>{if(!v)throw Error(label);checks.push(label);};
 for(const width of [375,768,1024,1440]){
  await page.setViewportSize({width,height:1000});
  await page.goto('http://127.0.0.1:3000/');
  await page.getByRole('button',{name:'Try a sample',exact:true}).waitFor();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.screenshot({path:`docs/screenshots/landing-${width}.png`,fullPage:width===375||width===1440});
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`landing ${width}: no horizontal overflow`);
  await page.getByRole('link',{name:'FOLLOW YOUR CURIOSITY',exact:true}).click();
  check(await page.getByRole('button',{name:'Try a sample',exact:true}).count()===1,`landing ${width}: section anchor preserves landing`);
  await page.goto('http://127.0.0.1:3000/#paper/gene-switch');
  await page.getByRole('button',{name:'Static graph',exact:true}).click();
  await page.locator('.react-flow__node[data-id="n1"]').waitFor();
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`workspace ${width}: no horizontal overflow`);
  await page.locator('.react-flow__node[data-id="n1"]').focus();
  await page.keyboard.press('Enter');
  check(await page.locator('.node-details h2').textContent()==='Inactive gene',`workspace ${width}: keyboard selects node`);
  if(width===375){
   await page.locator('.node-details .reference').first().click();
   await page.locator('.source-panel.mobile-active').waitFor();
   check((await page.locator('.source-passage mark').textContent()).includes('inactive (off)'), 'mobile source link preserves evidence');
   await page.locator('.source-passage.active-passage').getByRole('button',{name:'Ask about this passage'}).click();
   await page.locator('.learn-panel.mobile-active').waitFor();
   check((await page.locator('.context-chip').textContent()).includes('Figure 1'),'mobile passage opens contextual chat');
   await page.screenshot({path:'docs/screenshots/chat-375.png',fullPage:true});
   await page.getByRole('navigation',{name:'Workspace areas'}).getByRole('button',{name:'Visual',exact:true}).click();
  }
  await page.screenshot({path:`docs/screenshots/workspace-${width}.png`,fullPage:true});
  await page.getByRole('button',{name:'List view',exact:true}).click();
  check(await page.locator('.list-node').count()===6,`workspace ${width}: accessible list complete`);
  if(width===375)await page.getByRole('navigation',{name:'Workspace areas'}).getByRole('button',{name:'Source',exact:true}).click();
  await page.getByLabel('Search source',{exact:true}).fill('definitely-no-matching-word');
  check((await page.locator('.source-scroll').textContent()).includes('No passages match'),'source search empty state '+width);
 }
 return {passed:checks.length,checks};
}
