// Synthetic student scenarios. Write expectations independently of the search result.
// Each request starts fresh. A second request is a reformulation, not a conversational turn.
const fs = require('node:fs')
const path = require('node:path')
const before = require('./initial.cjs')
const after = require('../src/engine.js')
const tasks = [
 ['Asha','Between labs','Veg lunch ₹200, 30 min break, 10 min to eat','017',20],
 ['Asha','Lab starts earlier','Veg lunch ₹200, 28 min break, 10 min to eat','1',18],
 ['Ravi','Hostel budget','Cheapest veg food under ₹180 in 25 mins','167',25,'1'],
 ['Ravi','Strict cash limit','Veg meal for less than ₹150 in 20 minutes','1',20],
 ['Meher','Hinglish search','Kuch halka veg, 200 rupaye mein, 20 min','017',20,null,'Light'],
 ['Meher','Hinglish deadline','Veg khana ₹180, 20 minute mein chahiye','17',20],
 ['Kabir','After practice','Chicken salad for ₹240 in 20 min','3',20],
 ['Kabir','Ingredient restriction','Chicken salad without dairy under ₹250','Check'],
 ['Tara','Missed breakfast','I am famished, veg lunch for ₹250 in 25 min','01267',25,null,'Hearty'],
 ['Tara','Full bill check','Paneer wrap ₹220 in 25 minutes','',25],
 ['Dev','Before the bus','Fastest veg lunch within ₹250 in 25 min','01267',25,'1'],
 ['Dev','Strict time limit','Lemon rice within ₹180 in less than 20 min','',19],
 ['Isha','Allergy disclosure','I have a peanut allergy, veg for ₹200','Check'],
 ['Isha','Spelling variant','Veg under ₹200, no groundnuts','Check'],
 ['Noor','Short study break','I only want to nibble, veg ₹180 in 20 min','17',20,null,'Light'],
 ['Noor','Two diners','Veg lunch for two under ₹300 in 25 min','Check']
]
const names=['Khichdi','Idli','Wraps','Salad','Thali','Biryani','Dosa','Lemon rice','Pizza']
function run(engine,[persona,scenario,input,ids,cap,first,mood]){
 const q=engine.parse(input),list=engine.find(q)
 const got=q.issue?'Check':list.map(m=>m.id).sort().join('')
 const sameSet=got===ids
 const timeOk=cap==null||engine.deadline(q)===cap
 const firstOk=first==null||list[0]?.id===Number(first)
 const moodOk=!mood||(q.mood===mood&&list[0]?.tags.includes(mood))
 return {pass:Boolean(sameSet&&timeOk&&firstOk&&moodOk),outcome:q.issue?'Check':list.map(m=>names[m.id]).join(', ')||'No matches',
  deliveryMax:engine.deadline(q),preference:q.mood,reason:q.issue||'',failed:[!sameSet&&'result set',!timeOk&&'time',!firstOk&&'first choice',!moodOk&&'preference'].filter(Boolean)}
}
const records=tasks.map((t,i)=>({id:'S'+(Math.floor(i/2)+1)+(i%2?'b':'a'),persona:t[0],task:t[1],query:t[2],
 expected:t[3]==='Check'?'Check':t[3].split('').map(n=>names[n]).join(', ')||'No matches',maxDelivery:t[4]??null,first:t[5]?names[t[5]]:null,preference:t[6]||null,
 before:run(before,t),after:run(after,t)}))
for(const k of ['before','after']){
 console.log(k,records.filter(t=>t[k].pass).length,'/',records.length)
 for(const r of records.filter(t=>!t[k].pass))console.log(r.id,r[k].outcome,r[k].failed.join(', '))
}
fs.writeFileSync(path.join(__dirname,'../evidence/student-scenarios.json'),JSON.stringify(records,null,2)+'\n')
if(records.some(r=>!r.after.pass))process.exitCode=1
