// Fresh probes written after the first iteration. Keep misses visible.
const {parse,find,deadline}=require('../src/engine.js')
const tasks=[
 ['Veg meal for ₹180, 32 min total, reserve 10 min','167',22],
 ['Lowest bill for a veg lunch, ₹150 in 20 min','17',20,1],
 ['Halka khana ₹190 in 19 min','01',19,null,'Light'],
 ['Chicken lunch by 2 pm for ₹260','Check'],
 ['Something substantial under ₹250 in 25 min','012367',25,null,'Hearty'],
 ['Dosa below ₹176 in less than 23 minutes','6',22],
 ['Any nut-free options for ₹250?','Check'],
 ['A tiny bite before my lecture, veg, ₹200 in 20 min','017',20,null,'Light']
]
const rows=tasks.map(([query,expected,cap,first,mood])=>{
 const q=parse(query),list=find(q)
 const observed=q.issue?'Check':list.map(x=>x.id).sort().join('')
 const pass=observed===expected&&(cap==null||deadline(q)===cap)&&(first==null||list[0]?.id===first)&&(!mood||(q.mood===mood&&list[0]?.tags.includes(mood)))
 return {query,expected,observed,expectedMinutes:cap,observedMinutes:deadline(q),expectedFirst:first,observedFirst:list[0]?.id,expectedMood:mood,observedMood:q.mood,reason:q.issue,pass:Boolean(pass)}
})
console.log('Fresh probes:',rows.filter(r=>r.pass).length,'/',rows.length)
console.log(rows.filter(r=>!r.pass))
require('node:fs').writeFileSync(require('node:path').join(__dirname,'../evidence/fresh.json'),JSON.stringify(rows,null,2)+'\n')
