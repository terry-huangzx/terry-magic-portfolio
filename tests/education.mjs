import assert from 'node:assert/strict'
import {university, toolkit, experiences, projects, profile} from '../src/data.js'

assert.deepEqual(university.fields.map(f=>f.name),profile.studies)
const courses=university.fields.flatMap(f=>f.courses)
assert.equal(courses.length,17)
const stats=university.fields.find(f=>f.icon==='gaussian')
for(const topic of ['Time Series','Multivariate Analysis'])assert.ok(stats.courses.includes(topic))
assert.equal(new Set(courses).size,courses.length)

const works=[...experiences,...projects]
const tools=new Set()
for(const group of toolkit){
  assert.equal(group.items.length,6)
  for(const [name,id,field] of group.items){
    assert.ok(!tools.has(name),name)
    tools.add(name)
    if(id)assert.equal(works.filter(row=>row.id===id).length,1,name)
    else assert.ok(field,name)
  }
}
console.log(courses.length,'courses and',tools.size,'skills with valid references')
