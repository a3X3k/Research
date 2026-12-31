import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const core=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('const $=')[0]
const {readAccuracy,simulate,metrics}=runInNewContext(core+';({readAccuracy,simulate,metrics})')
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
 const d=simulate('single',.9678,10,10000,false)
 near(metrics(d,'macro'),[.9678,.967845404469819,.9678,.9677988068733532,.9964222222222224,.9642274612056607,.9642222222222222])
 assert.throws(()=>simulate('single',.5,10,1,false))
 assert.throws(()=>simulate('multi',.5,0,100,false))
 assert.throws(()=>simulate('single',.5,2,10000001,false))
})
test('Simulations are reproducible, preserve totals and have valid counts',()=>{
 for(const task of ['binary','single','multi'])for(const n of [10,101,10000])for(const skew of [false,true])for(const a of [0,.01,.3333,.5,.9678,1]){
  const k=task==='binary'?2:10,d=simulate(task,a,k,n,skew)
  assert.deepEqual(d,simulate(task,a,k,n,skew))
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
