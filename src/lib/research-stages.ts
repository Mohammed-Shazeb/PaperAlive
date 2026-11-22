export const researchStages = [
  {title:'Frame the question',color:'#7045a6',summary:'Decide what scientific evidence would make the model useful.',items:[
    ['Define the scientific aim','Ask whether AI can answer a clearly stated scientific question. The answer guides the choice of technique.',1,3],
    ['Prediction or emulation?','Decide whether the task calls for prediction or for a model that emulates a system. That distinction changes what success means.',1,3],
    ['Check feasibility','Compare the range of behaviours captured in the observations with the range the question requires.',1,3]]},
  {title:'Understand the data',color:'#116d84',summary:'Use the measurements and their limits to narrow the method choices.',items:[
    ['Inspect the inputs','Data availability and coverage constrain which algorithms can reasonably answer the question.',1,3],
    ['Prepare the observations','Consider cleaning, preparation and formatting before selecting an algorithm.',1,3],
    ['Make the work reusable','Apply FAIR principles to data and code. Zenodo and OSF are examples of platforms for sharing research materials.',5,6]]},
  {title:'Build on existing work',color:'#484e9a',summary:'Find relevant methods across disciplines and preserve how you used them.',items:[
    ['Translate terminology','Sequential Monte Carlo and particle filters can describe the same methods. Searching both names can uncover related work.',2,4],
    ['Reuse tools and models','Look for established packages such as scikit-learn. Consider pretrained models and transfer learning when collecting or annotating data is costly.',3,5],
    ['Track code changes','Use version control such as Git. Changes to external packages can affect whether a workflow still runs.',4,5]]},
  {title:'Establish a baseline',color:'#995711',summary:'Measure what complexity adds over a simple reference.',items:[
    ['Start with a naive rule','Random guesses or always predicting the most likely answer establish reference performance.',6,6],
    ['Compare standard methods','The authors cite a journal checklist that uses random forests, support vector machines and XGBoost as reference models.',6,6],
    ['Increase complexity gradually','Fit a simpler approach first. Use its performance and interpretability to decide whether a more complex method is worthwhile.',6,6]]},
  {title:'Test controlled scenarios',color:'#ab4056',summary:'Separate implementation problems from insufficient information.',items:[
    ['Generate known inputs','Try synthetic data whose generating process is known. The paper gives draws from a Gaussian distribution as a simple example.',7,7],
    ['Stress the model','Increase noise or reduce dataset size. Controlling the generator lets you investigate what changes performance.',7,7],
    ['Revisit assumptions','If performance fails even on synthetic inputs, revisit code and hyperparameters. If it succeeds, examine what the real data can support.',7,7],
    ['Include domain knowledge','Use mechanistic understanding when deciding what the model should learn from data.',8,8]]},
  {title:'Return to the science',color:'#247351',summary:'Judge whether predictions support a trustworthy scientific conclusion.',items:[
    ['Explain a prediction','SHAP can highlight influential features. The paper cites wildfire prediction as an application.',9,8],
    ['Check generalisation','Ask whether conclusions hold beyond the training distribution, particularly when deployment conditions change.',10,9],
    ['Revisit the original aim','Evaluate usefulness and scientific rigour alongside model scores. The medical diagnosis example illustrates the cost of sacrificing interpretability.',10,9]]}
] as const;
