import type { AnalysisRecord, Sample, SourceSegment } from './model';

const notes: Record<string,string[]> = {
 'ai-science': [
  'Imagine starting with a tool and only later deciding what success means. You could spend weeks improving a score that never answers your scientific question. Write down the question first, then describe the evidence that would help answer it. That gives you a concrete reason to choose an AI method.',
  'Before choosing an algorithm, look at what a single observation contains. Ask which measurements are available, how they were collected, and which transformations might change their meaning. A method can only use the information represented in its inputs. Cleaning and formatting are therefore scientific decisions as well as technical ones.',
  'A practical first step is to find an existing implementation and a published example of a similar question. Check their assumptions against your data. Reusing an established method can free up time to examine the scientific question, while an important mismatch tells you where new work may be needed.',
  'Suppose a complicated predictor looks impressive in isolation. To interpret its performance, first ask how a simple rule would perform on the same task. That comparison gives the result a reference point. The baseline should be easy to understand so you can explain what the more elaborate method contributes.',
  'A synthetic dataset lets you decide how its examples are generated. Change one feature, such as noise, and compare how the model responds. The point of this exercise is to investigate behavior under known conditions. Performance on those constructed examples still needs to be considered alongside evidence from real data.',
  'A strong score describes performance under a particular evaluation setup. Ask whether that setup represents the scientific situation where the result will be used. If the input distribution changes, performance may change too. Explain what the analysis contributes to understanding the original question and where its evidence ends.'
 ],
 'growth-maths': [
  'Think of the ratio as the instruction for taking one step. Starting at 3 with a ratio of 2 gives 3, 6, 12, then 24. Each new term uses the same multiplier. The exponent counts how many times that instruction has been applied, while the initial value sets the starting scale.',
  'Compare three sequences beginning at the same positive value. A multiplier of two makes each step larger, a multiplier of one half makes each step smaller, and a multiplier of one reproduces the current value. These cases follow directly from repeated multiplication.',
  'The discrete formula describes values at whole-number steps. Allowing a real exponent also gives values between those steps. For a positive ratio, the continuous curve agrees with the discrete sequence at the integers. The extra points come from this mathematical extension.',
  'In the exponential expression, evaluating at time zero gives the initial value C. The parameter a controls how the value changes as time advances. Its sign distinguishes increase, decrease and a constant value. Keeping those two roles separate makes the expression easier to interpret.',
  'Choose a starting time and look for the later time at which the value has doubled. Dividing the two exponential values cancels their common scale. That is why the doubling interval depends on the positive growth parameter and can be the same at different starting times.',
  'The derivative describes instantaneous change. Here its value equals the current amount multiplied by a fixed parameter. For example, doubling the current amount also doubles the instantaneous change when the parameter stays fixed. This connects the shape of the curve with a local rule.'
 ],
 'gene-switch': [
  'Read the switch as a picture of two possible model states. The state determines whether synthesis can occur. The amount of product is a separate quantity. Switching into the inactive state stops this source of new product, while product already present can still be lost over time.',
  'There are two directions to consider. An inactive gene can become active and an active gene can become inactive. A drawing of these transitions tells you which changes the model allows. Following the drawing in reading order does not specify how long a particular gene spends in either state.',
  'The third reaction connects the state of the gene to production. The symbol P stands for the product being counted, which may represent mRNA or protein. Keep the gene state and the product count separate when reading this passage. A state enables synthesis, while a synthesis event changes the count.',
  'Loss of product is a separate part of the model. The paper mentions active degradation and dilution during cell division. Both can reduce the amount of product being tracked. This is why changing the state of the gene and removing an existing product are different ideas.',
  'The authors use a simpler description to examine distributions produced by more complex models. Think of the distribution as a pattern of product counts. Reproducing that pattern is one question. Interpreting the fitted parameters as properties of the underlying process is another.',
  'A fitted parameter belongs to the model used for fitting. The paper reports that some effective parameters can reflect underlying behavior, while others can differ substantially. When interpreting a fit, ask which aspect of the observed distribution it explains and what further evidence supports a particular parameter.'
 ]
};

export function preparedSection(sample:Sample, segments:SourceSegment[]): AnalysisRecord {
 const ids=new Set(segments.map(s=>s.id));
 const data=sample.analysis.data;
 const nodes=data.nodes.filter(n=>n.references.some(r=>ids.has(r.segmentId))).map(n=>({...n,references:n.references.filter(r=>ids.has(r.segmentId))}));
 const nodeIds=new Set(nodes.map(n=>n.id));
 const i=sample.paper.segments.findIndex(s=>s.id===segments[0].id);
 const focus=nodes.find(n=>n.references[0]?.segmentId===segments[0].id)??nodes[0];
 const ref={segmentId:segments[0].id,quote:focus?.references[0]?.quote??segments[0].text.slice(0,100)};
 const others=data.nodes.filter(n=>!nodeIds.has(n.id));
 const options=[focus?.description??segments[0].text.slice(0,100),...others.slice(0,2).map(n=>n.description)];
 const answer=i%options.length;
 options.splice(answer,0,options.shift()!);
 return {...sample.analysis,coverage:[...ids],status:'partial',data:{...data,nodes,edges:data.edges.filter(e=>nodeIds.has(e.source)&&nodeIds.has(e.target)&&e.references.every(r=>ids.has(r.segmentId))),overview:[{text:notes[sample.paper.id][i],references:[ref]}],questions:[...data.questions.filter(q=>q.references.every(r=>ids.has(r.segmentId))),{id:'section-practice-'+i,prompt:'Which statement best explains this passage?',options,answer,explanation:focus?.description??segments[0].text,references:[ref]}]}};
}
