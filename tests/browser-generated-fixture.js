async page => {
 const checks=[];
 const check=(value,label)=>{if(!value)throw Error(label);checks.push(label);};
 const mode='CONTROLLED BROWSER FIXTURES — real ingestion; mocked analysis/chat; no live Groq validation';
 let analysisCalls=0;
 let chatCalls=0;
 let firstPaperId=null;
 let secondPaperId=null;
 let chatRequest=null;
 const title='CONTROLLED FIXTURE — active-gate lesson';
 const paragraphs=[
  'Synthetic source for software testing only. The closed gate accepts the input signal. This passage describes a named component in an invented teaching fixture, not a real scientific finding.',
  'The open gate releases the sample token. This second passage describes the fixture output condition. It supplies no numerical rate and makes no claim about a physical mechanism.',
  'The observer records the token label. The final passage describes a record in this synthetic fixture. It does not report an experiment, causal result, or measured performance.'
 ];
 const quoted=['The closed gate accepts the input signal','The open gate releases the sample token','The observer records the token label'];
 const names=['Fixture closed gate','Fixture open gate','Fixture observer record'];
 await page.setViewportSize({width:1440,height:1000});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.route('**/api/analyze',async route=>{
  analysisCalls++;
  const body=route.request().postDataJSON();
  const paper=body.paper;
  const segments=paper.segments.filter(segment=>body.selected.includes(segment.id));
  const outline=paper.title.includes('outline-only');
  if(outline)secondPaperId=paper.id;else firstPaperId=paper.id;
  const reference=index=>({segmentId:segments[index].id,quote:outline?'This second fixture supplies only an observation':quoted[index]});
  const nodes=outline?[]:names.map((name,index)=>({id:`fixture-node-${index+1}`,title:name,role:index===2?'Record':'Condition',description:`Controlled fixture explanation for ${name.toLowerCase()}. This is test content, not live output.`,references:[reference(index)]}));
  await route.fulfill({json:{analysis:{mode:'live',date:'2026-11-14',review:'CONTROLLED TEST FIXTURE; not an actual provider response.',coverage:segments.map(segment=>segment.id),status:'partial',data:{schemaVersion:1,template:outline?'outline':'pipeline',overview:[{text:outline?'Controlled fixture: the source only supplies an observation.':'Controlled fixture: inspect a closed gate, an open gate, and an observer record.',references:[reference(0)]}],nodes,edges:outline?[]:[{id:'fixture-edge-1',source:nodes[0].id,target:nodes[1].id,label:'Teaching order only',kind:'explanation sequence',references:[]},{id:'fixture-edge-2',source:nodes[1].id,target:nodes[2].id,label:'Teaching order only',kind:'explanation sequence',references:[]}],questions:[],missingInformation:[outline?'Controlled fixture: no coherent diagram or causal relationship is supported.':'Controlled fixture: no measured rate or experiment is supplied.']}}}});
 });
 await page.route('**/api/chat',async route=>{
  chatCalls++;
  chatRequest=route.request().postDataJSON();
  const body=chatRequest;
  const unsupported=body.question.includes('numerical rate')||body.paper.title.includes('outline-only');
  const segment=body.paper.segments.find(item=>item.id===body.selected)||body.paper.segments[0];
  await route.fulfill({json:{answer:{claims:[unsupported?{kind:'limitation',text:'Controlled fixture answer: the supplied passages do not state a numerical rate or a supported mechanism.',references:[]}:{kind:'paper',text:'Controlled fixture answer: the open gate releases the sample token.',references:[{segmentId:segment.id,quote:quoted[1]}]}]},coverage:[segment.id]}});
 });
 try{
  await page.goto('http://127.0.0.1:3000/#import');
  await page.getByLabel('Paper or section title',{exact:true}).fill(title);
  await page.getByLabel('Text to explore',{exact:true}).fill(paragraphs.join('\n\n'));
  await page.getByRole('button',{name:'Review extracted text',exact:true}).click();
  await page.getByRole('heading',{name:'Take a look at the text.',exact:true}).waitFor();
  check(await page.locator('.preview-passage').count()===3,'real pasted-text ingestion creates three inspectable passages');
  await page.getByRole('button',{name:'Analyze selected passages',exact:true}).click();
  await page.getByTestId('animated-result').waitFor();
  check(analysisCalls===1,'fresh input reaches analysis route exactly once (controlled response)');
  check(await page.locator('.scene-node').count()===3,'fresh generated fixture renders three distinct scene concepts');
  for(const name of names)check(await page.locator('.scene-node strong').filter({hasText:name}).count()===1,`scene title is content-specific: ${name}`);
  check(await page.getByText('Frame the question',{exact:true}).count()===0,'fresh input does not substitute prepared sample concepts');
  await page.getByLabel('Explore a step',{exact:true}).selectOption('1');
  check(await page.locator('.node-details h2').textContent()===names[1],'deterministic step selection targets the generated node');
  await page.locator('.node-details .reference').first().click();
  check(await page.locator('.source-passage mark').textContent()===quoted[1],'generated step citation highlights its actual ingested passage');
  await page.getByRole('button',{name:'Chat',exact:true}).click();
  const ownQuestion='Why is the open gate included? My own controlled test question.';
  await page.getByLabel('Your question',{exact:true}).fill(ownQuestion);
  await page.getByRole('button',{name:'Ask about this',exact:true}).click();
  check(await page.getByLabel('Your question',{exact:true}).inputValue()===ownQuestion,'selected-element context preserves the user’s independently typed question');
  check((await page.locator('.context-chip').textContent()).includes(names[1]),'selected generated concept appears in the visible chat context');
  await page.getByRole('button',{name:'Send question',exact:true}).click();
  await page.getByText('Controlled fixture answer: the open gate releases the sample token.',{exact:true}).waitFor();
  check(chatRequest.paper.id===firstPaperId&&chatRequest.selected===chatRequest.paper.segments[1].id,'chat request carries the correct new document and selected passage');
  check((await page.locator('.exchange').first().textContent()).includes('Source quote found'),'controlled supported answer has an inspectable matched citation');
  await page.locator('.exchange .reference').first().click();
  check(await page.locator('.source-passage mark').textContent()===quoted[1],'chat citation navigates to the same source evidence');
  await page.getByLabel('Your question',{exact:true}).fill('What numerical rate did this fixture measure?');
  await page.getByRole('button',{name:'Send question',exact:true}).click();
  await page.getByText('Controlled fixture answer: the supplied passages do not state a numerical rate or a supported mechanism.',{exact:true}).waitFor();
  check((await page.locator('.exchange').last().textContent()).includes('limitation'),'unsupported controlled answer is visibly marked as a limitation');
  await page.getByRole('button',{name:'New paper',exact:true}).click();
  await page.getByLabel('Paper or section title',{exact:true}).fill('CONTROLLED FIXTURE — outline-only observation');
  await page.getByLabel('Text to explore',{exact:true}).fill('This second fixture supplies only an observation. The label was recorded once, but no method, sequence, relationship, numerical rate, or mechanism is established. This is synthetic software-test text.');
  await page.getByRole('button',{name:'Review extracted text',exact:true}).click();
  await page.getByRole('heading',{name:'Take a look at the text.',exact:true}).waitFor();
  await page.getByRole('button',{name:'Analyze selected passages',exact:true}).click();
  await page.getByRole('heading',{name:'An outline is more honest here.',exact:true}).waitFor();
  check(firstPaperId!==secondPaperId,'second input has its own document identity');
  check(await page.getByTestId('analysis-three-canvas').count()===0,'unsupported diagram does not show a fabricated scene');
  check((await page.locator('.overview-claim').textContent()).includes('only supplies an observation'),'supported overview remains available without a visual');
  await page.getByRole('button',{name:'Chat',exact:true}).click();
  check(await page.locator('.exchange').count()===0&&await page.locator('.context-chip').count()===0,'second document clears previous conversation and visual context');
  await page.getByLabel('Your question',{exact:true}).fill('What are the limitations of this observation?');
  await page.getByRole('button',{name:'Send question',exact:true}).click();
  await page.getByText('Controlled fixture answer: the supplied passages do not state a numerical rate or a supported mechanism.',{exact:true}).waitFor();
  check(chatRequest.paper.id===secondPaperId,'free-form chat remains usable for the second input without a diagram');
  check(analysisCalls===2&&chatCalls===3,'playback and selection do not create extra provider requests');
  return {mode,passed:checks.length,checks};
 }finally{
  await page.unroute('**/api/analyze');
  await page.unroute('**/api/chat');
 }
}
