import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const core=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('const el=')[0]
const {parseAccuracy,examples,at}=runInNewContext(core+';({parseAccuracy,examples,at})')
test('Fractional and percentage input',()=>{
 for(const x of ['0.925','.925','92.5','92.5%','92,500%']) {
  const data=parseAccuracy(x)
  assert.equal(data.pct,'92.5%')
  assert.equal(data.n,1000n)
  assert.equal(data.count,70376n)
 }
 assert.equal(parseAccuracy('1').pct,'100%')
 assert.equal(parseAccuracy('1%').pct,'1%')
 assert.equal(parseAccuracy('0.001').pct,'0.1%')
 for(const x of ['','abc','-5','101%','...'])assert.throws(()=>parseAccuracy(x))
})
test('Balanced examples and extreme cases',()=>{
 const data=parseAccuracy('90')
 assert.equal(data.count,1001n)
 assert.deepEqual(Array.from(examples(data)[2]),['90.00%','90.00%','90.00%','90.00%',5n,5n])
 assert.equal(examples(parseAccuracy('100'))[0][2],'100.00%')
 assert.equal(examples(parseAccuracy('0'))[0][2],'0.00%')
 assert.equal(at(data,10n)[0],'—')
})
test('Indexed rows agree with direct enumeration',()=>{
 for(let c=0n;c<=15n;c++)for(let e=0n;e<=15n;e++){
  let i=0n
  for(let t=0n;t<=c;t++)for(let g=0n;g<=e;g++){
   const row=at({correct:c,errors:e},i++)
   assert.equal(row[4],e-g)
   assert.equal(row[5],g)
   if(t+g>0n)assert.ok(Math.abs(parseFloat(row[1])-100*Number(t)/Number(t+g))<0.00501)
  }
  assert.equal(i,(c+1n)*(e+1n))
 }
})
