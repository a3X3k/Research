import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const core=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('const el=')[0]
const {parseAccuracy,scores,matrix}=runInNewContext(core+';({parseAccuracy,scores,matrix})')
test('Fractional and percentage input',()=>{
 for(const x of ['0.925','.925','92.5','92.5%','92,500%']) {
  const data=parseAccuracy(x)
  assert.equal(data.pct,'92.5%')
  assert.equal(data.n,1000n)
  assert.equal(scores(data)[2],"90.80%")
 }
 assert.equal(parseAccuracy('1').pct,'100%')
 assert.equal(parseAccuracy('1%').pct,'1%')
 assert.equal(parseAccuracy('0.001').pct,'0.1%')
 for(const x of ['','abc','-5','101%','...'])assert.throws(()=>parseAccuracy(x))
})
test('All scores come from one table with the requested accuracy',()=>{
 for(let k=0;k<=10000;k++){
  const data=parseAccuracy((k/100)+'%')
  const {tp,fn,tn,fp}=matrix(data)
  const total=tp+fn+tn+fp
  assert.equal((tp+tn)*data.n,data.correct*total)
  assert.equal((tp+fn)*5n,total*2n)
  assert.equal(fn*(tn+fp),fp*(tp+fn))
 }
 assert.deepEqual(Array.from(scores(parseAccuracy('90%'))),['85.71%','90.00%','87.80%','90.00%'])
 assert.ok(scores(parseAccuracy('0')).every(x=>x==='0.00%'))
 assert.ok(scores(parseAccuracy('1')).every(x=>x==='100.00%'))
})
