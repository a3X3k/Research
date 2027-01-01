import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const core=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('const $=')[0]
const {readAccuracy,estimateCounts,metrics,combinedReport,illustrate,tableText,readAUC,illustrateROC,rocSVG,rocColor}=runInNewContext(core+';({readAccuracy,estimateCounts,metrics,combinedReport,illustrate,tableText,readAUC,illustrateROC,rocSVG,rocColor})')
function near(actual,expected){
 assert.equal(actual.length,expected.length)
 expected.forEach((x,i)=>assert.ok(Math.abs(actual[i]-x)<1e-10,actual[i]+' != '+x))
}
test('Accuracy input',()=>{
 for(const s of ['0.9678','96.78','96.78%','96,78%'])assert.ok(Math.abs(readAccuracy(s)-.9678)<1e-10)
 assert.equal(readAccuracy('1'),1)
 assert.equal(readAccuracy('1%'),.01)
 for(const s of ['nan','','-1','101%','12x'])assert.throws(()=>readAccuracy(s))
})
test('Binary macro scores, MCC and kappa',()=>{
 const d={actual:[3,2],pred:[2,3],hit:[2,2],correct:4,n:5}
 near(metrics(d,'macro'),[.8,5/6,5/6,.8,5/6,2/3,8/13])
})
test('Multilabel pooled and weighted scores',()=>{
 const d={actual:[2,1],pred:[1,2],hit:[1,1],correct:2,n:4,multi:true}
 near(metrics(d,'micro'),[.5,2/3,2/3,2/3,.8,7/15,7/15])
 near(metrics(d,'weighted').slice(1,4),[5/6,2/3,2/3])
})
test('Example accuracy and invalid counts',()=>{
 const d=estimateCounts('single',.9678,10,10000,false)
 near(metrics(d,'macro'),[.9678,.967845404469819,.9678,.9677988068733532,.9964222222222224,.9642274612056607,.9642222222222222])
 assert.throws(()=>estimateCounts('single',.5,10,1,false))
 assert.throws(()=>estimateCounts('multi',.5,0,100,false))
 assert.throws(()=>estimateCounts('single',.5,2,10000001,false))
})
test('Estimates are reproducible, preserve totals and have valid counts',()=>{
 for(const task of ['binary','single','multi'])for(const n of [10,101,10000])for(const skew of [false,true])for(const a of [0,.01,.3333,.5,.9678,1]){
  const k=task==='binary'?2:10,d=estimateCounts(task,a,k,n,skew)
  assert.deepEqual(d,estimateCounts(task,a,k,n,skew))
  assert.equal(d.correct,Math.round(a*n))
  for(let i=0;i<k;i++){
   assert.ok(d.hit[i]<=Math.min(d.pred[i],d.actual[i]))
   assert.ok(d.actual[i]+d.pred[i]-d.hit[i]<=n)
  }
  const sum=v=>v.reduce((x,y)=>x+y,0)
  if(task!=='multi'){
   assert.equal(sum(d.actual),n)
   assert.equal(sum(d.pred),n)
   assert.equal(sum(d.hit),d.correct)
   near(metrics(d,'micro').slice(0,4),Array(4).fill(d.correct/n))
  }else assert.equal(sum(d.actual)+sum(d.pred)-2*sum(d.hit),n-d.correct)
 }
})
function values(task,d,avg){
 return Object.fromEntries(combinedReport(task,d,avg).map(([key,,v])=>[key,v]))
}
test('Binary results are independent of positive class choice',()=>{
 const d={actual:[70,30],pred:[66,34],hit:[60,24],correct:84,n:100}
 const v=values('binary',d,'macro')
 near([v['Balanced accuracy'],v['G-mean'],v['Youden’s J']],[(.8+6/7)/2,Math.sqrt(.8*6/7),.8+6/7-1])
 const swapped={actual:[30,70],pred:[34,66],hit:[24,60],correct:84,n:100}
 for(const avg of ['macro','weighted','micro'])near(Object.values(values('binary',d,avg)),Object.values(values('binary',swapped,avg)))
})
test('Multiclass balanced accuracy remains macro recall',()=>{
 const d={actual:[5,3,2],pred:[6,2,2],hit:[4,2,1],correct:7,n:10}
 for(const avg of ['micro','weighted','macro']){
  assert.equal(values('single',d,avg)['Balanced accuracy'],(.8+2/3+.5)/3)
 }
})
test('Multilabel exact matches, pooled Jaccard, Hamming loss and label accuracy',()=>{
 const d={actual:[2,1],pred:[1,2],hit:[1,1],correct:2,n:4,multi:true}
 const v=values('multi',d,'micro')
 near([v['Exact match'],v.Jaccard,v['Hamming loss'],v['Label accuracy']],[.5,.5,.25,.75])
})
test('One row per model metric with no individual class results',()=>{
 for(const task of ['binary','single','multi']){
  const d=estimateCounts(task,.9,task==='binary'?2:5,100,false)
  const rows=combinedReport(task,d,'macro')
  assert.equal(rows.length,task==='binary'?16:task==='single'?14:15)
  assert.equal(new Set(rows.map(r=>r[0])).size,rows.length)
  for(const [,scope] of rows)assert.ok(['Overall','Pooled','All labels','Macro','Macro recall'].includes(scope))
 }
})
test('Each calculator uses only the main form and a single table',()=>{
 const page=readFileSync(new URL('./index.html',import.meta.url),'utf8')
 assert.equal(page.match(/<table\b/g).length,1)
 assert.doesNotMatch(page,/<details\b|<footer\b|id="(?:batch|time|train|runs|extras|guide|which|detailLabel|binaryOption)"/)
 for(const id of page.matchAll(/\$\('([\w-]+)'\)/g))assert.ok(page.includes('id="'+id[1]+'"'),id[1])
})
test('Final testing accuracy equals the input for every epoch count',()=>{
 for(const a of [0,.25,.9678,.9999,1])for(const n of [1,2,5,100,10000]){
  const {accuracy,loss}=illustrate(a,n)
  assert.equal(accuracy[2].at(-1),a)
  for(const v of [...accuracy,...loss])assert.equal(v.length,n)
  assert.ok(accuracy.every(v=>v.every(x=>x>=0&&x<=1)))
  assert.ok(loss.every(v=>v.every(x=>Number.isFinite(x)&&x>=0)))
 }
})
test('Only positive integer epoch counts up to 10000 are accepted',()=>{
 for(const n of [0,-1,2.5,NaN,10001])assert.throws(()=>illustrate(.9,n))
 assert.deepEqual(illustrate(.9,20),illustrate(.9,20))
})
test('Charts contain only plot elements, axis labels and legends',()=>{
 const src=readFileSync(new URL('./index.html',import.meta.url),'utf8')
 const plot=runInNewContext(src.slice(src.indexOf('function chartSVG('),src.indexOf('let historyData'))+';chartSVG')
 for(const kind of ['accuracy','loss'])for(const small of [true,false])for(const n of [1,100,500]){
  const svg=plot(kind,illustrate(.9678,n)[kind],small)
  assert.doesNotMatch(svg,/illustrative|not measured|hypothetical|estimated/i)
  assert.match(svg,/>Epochs</)
  for(const name of ['Training','Validation','Testing'])assert.ok(svg.includes('>'+name+' '+(kind==='accuracy'?'Accuracy':'Loss')+'<'))
  assert.doesNotMatch(svg,/NaN|Infinity/)
 }
})

test('Clipboard contains only the table header and data rows',()=>{
 const rows=[['Accuracy','Overall','95.0000%'],['Recall','Macro','94.9800%']]
 assert.equal(tableText(rows),'Metric\tScope\tResult\nAccuracy\tOverall\t95.0000%\nRecall\tMacro\t94.9800%')
})
test('AUC accepts fractions and percentages',()=>{
 for(const v of ['0.973','97.3%','97.3','.973','0,973'])assert.ok(Math.abs(readAUC(v)-.973)<1e-12)
 for(const v of ['','abc','-1','101%','Infinity'])assert.throws(()=>readAUC(v))
})
test('ROC staircases are monotone and match supplied areas',()=>{
 for(const auc of [0,.00001,.25,.5,.973,.926,.923,.922,.906,.893,.866,.572,.97712345,.99999999,1]){
  const {points}=illustrateROC('OcuFabric',auc)
  let area=0,x=0,y=0
  for(const [u,v] of points){
   assert.ok(u>=x&&v>=y&&(u===x||v===y))
   area+=(u-x)*y
   x=u;y=v
  }
  assert.equal(x,1);assert.equal(y,1)
  assert.ok(Math.abs(area-auc)<1e-11,auc+' vs '+area)
 }
})
test('ROC comparison is reproducible and escapes legend text',()=>{
 const models=Array.from({length:12},(_,i)=>({name:i?'Rival '+i:'A&B <primary>',color:rocColor(i),...illustrateROC('Model '+i,.973)}))
 assert.deepEqual(models[0].points,illustrateROC('Model 0',.973).points)
 assert.notDeepEqual(models[0].points,models[1].points)
 const svg=rocSVG(models)
 assert.equal((svg.match(/<polyline/g)||[]).length,12)
 assert.ok(svg.includes('A&amp;B &lt;primary&gt; (AUC = 0.973)'))
 assert.ok(svg.includes('>Illustrative ROC<'))
 assert.ok(svg.lastIndexOf('A&amp;B')<svg.lastIndexOf('Rival 11'))
 assert.ok(svg.includes('height="1003"'))
 assert.doesNotMatch(rocSVG([]),/<polyline/)
})
