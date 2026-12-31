import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const core=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('const $=')[0]
const {readAccuracy,estimateCounts,metrics,report,combinedReport}=runInNewContext(core+';({readAccuracy,estimateCounts,metrics,report,combinedReport})')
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
test('Binary positive class, MCC and kappa',()=>{
 const d={actual:[3,2],pred:[2,3],hit:[2,2],correct:4,n:5}
 near(metrics(d,'binary',1),[.8,2/3,1,.8,2/3,2/3,8/13])
 near(metrics(d,'binary',0),[.8,1,2/3,.8,1,2/3,8/13])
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
test('Binary diagnostics are based on positive-class counts',()=>{
 const d={actual:[70,30],pred:[66,34],hit:[60,24],correct:84,n:100}
 const values=view=>report('binary',view,d,'binary',0).map(row=>row[1])
 near(values('advanced'),[(.8+6/7)/2,Math.sqrt(.8*6/7),.8+6/7-1,1/7,.2,60/66])
 near(values('detail'),[24,10,6,60,120/166,120/154,24/40])
})
test('Multiclass balanced accuracy remains macro recall',()=>{
 const d={actual:[5,3,2],pred:[6,2,2],hit:[4,2,1],correct:7,n:10}
 for(const avg of ['micro','weighted','macro']){
  const advanced=report('single','advanced',d,avg,0)
  assert.equal(advanced[0][1],(.8+2/3+.5)/3)
  assert.ok(advanced.every(row=>row[1]>=0&&row[1]<=1))
 }
 near(report('single','detail',d,'macro',2).map(r=>r[1]),[2,2,.5,.5,.5,7/8,1/3])
})
test('Multilabel exact matches, pooled Jaccard, Hamming loss and label accuracy',()=>{
 const d={actual:[2,1],pred:[1,2],hit:[1,1],correct:2,n:4,multi:true}
 const core=report('multi','core',d,'micro',0)
 const advanced=report('multi','advanced',d,'micro',0)
 assert.equal(core[0][1],.5)
 assert.equal(core[4][1],.25)
 assert.equal(advanced[0][1],.75)
 assert.equal(advanced[3][1],.5)
})
test('One table retains every metric and distinguishes individual and averaged scores',()=>{
 for(const task of ['binary','single','multi']){
  const d=estimateCounts(task,.9,task==='binary'?2:5,100,false)
  const rows=combinedReport(task,d,'macro',1)
  const original=['core','advanced','detail'].flatMap(part=>report(task,part,d,'macro',1))
  assert.equal(rows.length,task==='binary'?20:21)
  rows.forEach(([,scope,value,type],i)=>{
   assert.ok(scope)
   assert.equal(value,original[i][1])
   assert.equal(type,original[i][2])
  })
  assert.equal(rows[0][1],'Overall')
  assert.equal(rows.at(-1)[1],task==='binary'?'Positive class':task==='single'?'Class 2':'Label 2')
  assert.equal(new Set(rows.map(r=>r[0]+' '+r[1])).size,rows.length)
 }
})

test('Each calculator uses only the main form and a single table',()=>{
 const page=readFileSync(new URL('./index.html',import.meta.url),'utf8')
 assert.equal(page.match(/<table\b/g).length,1)
 assert.doesNotMatch(page,/<details\b|<footer\b|id="(?:batch|time|train|runs|extras|guide)"/)
 for(const id of page.matchAll(/\$\('([\w-]+)'\)/g))assert.ok(page.includes('id="'+id[1]+'"'),id[1])
})
