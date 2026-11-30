async page => { await page.unroute("**/api/chat");
 const checks=[]; const check=(v,n)=>{if(!v)throw Error(n);checks.push(n);};
 await page.setViewportSize({width:1440,height:1000});
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('http://127.0.0.1:3005/');
 await page.getByRole('button',{name:'Get started',exact:true}).click();
 await page.getByLabel('Paper or section title',{exact:true}).fill('Live test — synthetic gate example');
 await page.getByLabel('Text to explore',{exact:true}).fill('Synthetic teaching example, not a scientific finding. A gate has two states: closed and open. A closed gate retains a token. An open gate releases the token. An observer records the released token label. No numerical rates, experiments, measured accuracy or elapsed times are provided.');
 await page.getByRole('button',{name:'Review extracted text',exact:true}).click();
 await page.getByRole('button',{name:'Analyze selected passages',exact:true}).click();
 await page.getByTestId('analysis-three-canvas').waitFor({timeout:60000});
 check(await page.locator('.scene-node').count()>0,'actual live analysis renders Three.js concepts');
 await page.getByRole('button',{name:'Play explanation',exact:true}).click();
 await page.waitForTimeout(3700);
 await page.getByRole('button',{name:'Pause explanation',exact:true}).click();
 check(Number(await page.getByTestId('animated-result').getAttribute('data-step'))>0,'actual live scene advances during playback');
 await page.getByLabel('Explore a step',{exact:true}).selectOption('0');
 await page.locator('.node-details .reference').first().click();
 check(await page.locator('.source-passage mark').count()>0,'live concept reference highlights imported source');
 for(const width of [375,768,1024,1440]){
  await page.setViewportSize({width,height:1000});
  if(width===375)await page.getByRole('navigation',{name:'Workspace areas'}).getByRole('button',{name:'Visual',exact:true}).click();
  await page.waitForTimeout(250);
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'live visual fits '+width);
  await page.screenshot({path:`docs/screenshots/production/live-synthetic-visual-${width}.png`,fullPage:true});
 }
 await page.getByRole('button',{name:'Ask about this',exact:true}).click();
 await page.getByLabel('Your question',{exact:true}).fill('What numerical rates were measured? Explain what is missing.');
 await page.getByRole('button',{name:'Send question',exact:true}).click();
 await page.locator('.exchange').first().waitFor({timeout:60000});
 check((await page.locator('.exchange').textContent()).includes('limitation'),'actual live chat marks unsupported requested rate as a limitation');
 await page.screenshot({path:'docs/screenshots/production/live-synthetic-chat-1440.png',fullPage:true});
 return {mode:'Real Groq output; synthetic teaching input; no mocked routes',passed:checks.length,checks};
}




