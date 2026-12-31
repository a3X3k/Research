import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const core=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('const el=')[0]
const {parseAccuracy,maxima}=runInNewContext(core+';({parseAccuracy,maxima})')
test('Fractional and percentage input',()=>{
 for(const x of ['0.925','.925','92.5','92.5%','92,500%']) {
  const data=parseAccuracy(x)
  assert.equal(data.pct,'92.5%')
  assert.equal(data.n,1000n)
  assert.equal(maxima(data)[2],"96.10%")
 }
 assert.equal(parseAccuracy('1').pct,'100%')
 assert.equal(parseAccuracy('1%').pct,'1%')
 assert.equal(parseAccuracy('0.001').pct,'0.1%')
 for(const x of ['','abc','-5','101%','...'])assert.throws(()=>parseAccuracy(x))
})
test('Independent maxima match exhaustive binary matrices',()=>{
 for(let correct=0;correct<=100;correct++){
  const best=[0,0,0,0]
  for(let tp=0;tp<=correct;tp++)for(let fp=0;fp<=100-correct;fp++){
   const tn=correct-tp,fn=100-correct-fp
   const scores=[tp/(tp+fp),tp/(tp+fn),2*tp/(2*tp+fp+fn),tn/(tn+fp)]
   scores.forEach((v,j)=>{if(v>best[j])best[j]=v})
  }
  const actual=maxima(parseAccuracy(correct+'%'))
  best.forEach((v,j)=>assert.ok(Math.abs(parseFloat(actual[j])-v*100)<0.00501))
 }
 assert.equal(maxima(parseAccuracy('90%'))[2],'94.74%')
 assert.equal(maxima(parseAccuracy('99.99999%'))[2],'>99.99%')
})
