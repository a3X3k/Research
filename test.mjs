import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const core=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('const $=')[0]
const {readAccuracy,simulate,metrics,fromCSV}=runInNewContext(core+';({readAccuracy,simulate,metrics,fromCSV})')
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
 const d=fromCSV('actual,predicted\n0,0\n0,0\n0,1\n1,1\n1,1\n','binary')
 near(metrics(d,'binary',1),[.8,2/3,1,.8,2/3,2/3,8/13])
 near(metrics(d,'binary',0),[.8,1,2/3,.8,1,2/3,8/13])
})
test('Quoted labels, BOM, reversed headers, newlines and macro averages',()=>{
 const d=fromCSV('\ufeffpredicted,actual\r\n"a,b","a,b"\r\nb,b\r\n"a,b",c\r\n','single')
 assert.equal(d.labels[0],'a,b')
 near(metrics(d,'macro').slice(0,5),[2/3,.5,2/3,5/9,5/6])
 near(metrics(d,'micro').slice(0,4),[2/3,2/3,2/3,2/3])
})
test('Multilabel order, duplicates, empty sets and pooled metrics',()=>{
 const d=fromCSV('actual,predicted\na|b,b|a|a\na,\n,b\n,\n','multi')
 near(metrics(d,'micro'),[.5,2/3,2/3,2/3,.8,7/15,7/15])
 near(metrics(d,'weighted').slice(1,4),[5/6,2/3,2/3])
})
test('Invalid records and undefined ratios',()=>{
 for(const s of ['a,b','actual,predicted\na,','actual,predicted\na,b,c','actual,predicted\na,"b'])assert.throws(()=>fromCSV(s,'single'))
 assert.throws(()=>fromCSV('actual,predicted\na,b\nc,a','binary'))
 assert.throws(()=>fromCSV('actual,predicted\na||b,c','multi'))
 const scores=metrics(fromCSV('actual,predicted\na,a','single'),'macro')
 assert.ok(Number.isNaN(scores[5])&&Number.isNaN(scores[6]))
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
