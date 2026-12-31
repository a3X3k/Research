// Run with node --test test.mjs. The explorer has no build step.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const script = readFileSync(new URL('./index.html', import.meta.url), 'utf8').split('<script>')[1]
const core = script.slice(0,script.indexOf('let rows,count,stats'))
const { enumerate, scores, names, formulas } = runInNewContext(core+';({enumerate,scores,names,formulas})')

test('Exhaustive comparison with independent partitions of N', () => {
  for (let n=1;n<=15;n++) {
    const lookup = new Map()
    for (let t=0;t<=n;t++) for (let f=0;f<=n-t;f++) for (let g=0;g<=n-t-f;g++) {
      const u=n-t-f-g
      for(const p of [null,t+g]){
        const key=[t+u,p].join()
        if(!lookup.has(key))lookup.set(key,new Set())
        lookup.get(key).add([t,f,g,u].join())
      }
    }
    for(const [key,expected] of lookup) {
      const [c,p]=key.split(',')
      const {rows,count}=enumerate(n,100*Number(c)/n,p===''?null:Number(p),-1)
      assert.equal(count,expected.size)
      for(let i=0;i<rows.length;i+=4) assert.ok(expected.delete(rows.slice(i,i+4).join()))
    }
  }
})

test('Rounding boundaries, invalid inputs and known totals',()=>{
  assert.equal(enumerate(100,90,null,-1).count,1001)
  assert.equal(enumerate(100,90,20,-1).count,11)
  assert.throws(()=>enumerate(101,90,null,-1))
  assert.throws(()=>enumerate(101,90,102,-1))
  assert.equal(enumerate(200,90,null,0).blocks.map(b=>b.c).join(), '179,180')
})

test('Metric definitions, undefined denominators and extremes',()=>{
  const v=scores(10,0,10,80)
  assert.equal(v.length,38)
  assert.equal(names.length,v.length)
  assert.equal(formulas.length,v.length)
  assert.deepEqual(Array.from(v.slice(0,5)),[1,.5,2/3,1,.9])
  assert.equal(scores(0,10,10,0)[17],-1)
  assert.equal(scores(10,0,0,10)[17],1)
  assert.ok(Number.isNaN(scores(0,0,0,20)[0]))
  assert.ok(Number.isNaN(scores(0,0,0,20)[17]))
})
