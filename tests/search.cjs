const {parse,find,menu,deadline}=require('../src/engine.js'),fs=require('node:fs'),assert=require('node:assert/strict')
// Each expected menu set uses fixed image IDs. Order is irrelevant unless checking preference ranking.
const cases=[
['Filters','Light veg lunch under ₹250 in 20 min','017'],
['Filters','Something light under ₹250 within 20 minutes','0137'],
['Filters','Filling veg lunch, ₹250, 35 min break, 10 min to eat','01267'],
['Filters','Chicken under ₹250 in 20 min','3'],
['Filters','Non-veg within Rs. 261, 33 mins','35'],
['Filters','Halka veg khana 200 mein 20 min','017'],
['Filters','Veg lunch for ₹150','17'],
['Filters','₹175 in 22 minutes','167'],
['Filters','Veg thali under ₹250 in 25 min',''],
['Filters','Veg thali up to ₹262 in 25 min','4'],
['Filters','Dosa ₹175 in 21 minutes',''],
['Filters','Paneer wraps ₹225 in 25 minutes','2'],
['Filters','₹131 within 60 min',''],
['Filters','Chicken under ₹240 within 19 min',''],
['Filters','₹132, 26 min break, 10 min to eat','1'],
['Filters','Veg under ₹120 in 15 min',''],
['Filters','Pizza under ₹280 in 32 min','8'],
['Filters','Lemon rice ₹150 in 19 min',''],
['Clarify','I need peanut-free food under ₹200','Clarify'],
['Clarify','Jain thali for ₹300','Clarify'],
['Clarify','Veg chicken ₹250','Clarify'],
['Clarify','No onion or garlic please','Clarify'],
['Clarify','20 min break, 20 min to eat','Clarify'],
['Clarify','Veg for two ₹250','Clarify'],
['Clarify','Lunch by 1:30 pm for ₹250','Clarify'],
['Clarify','Sushi in 20 minutes','Clarify'],
['Clarify','Veg under 250 or 350','Clarify'],
['Clarify','Lunch in 0 min','Clarify'],
['Preference','I could eat a horse','Hearty'],
['Preference','Absolutely starving today','Hearty'],
['Preference','I am famished','Hearty'],
['Preference','Something that feels home cooked','Comfort'],
['Preference','Missing ghar ka khana today','Comfort'],
['Preference','Please give it a kick','Spicy'],
['Preference','I love a bit of chilli','Spicy'],
['Preference','Halka sa lunch please','Light'],
['Preference','Nothing too heavy for lunch','Light'],
['Preference','I only want to nibble','Light']
]
const names=['Khichdi','Idli','Wraps','Salad','Thali','Biryani','Dosa','Lemon rice','Pizza']
const label=ids=>ids.split('').map(i=>names[i]).join(', ')||'No meals'
const results=cases.map(([group,input,target],i)=>{
 let q=parse(input),out=find(q)
 let expected=group==='Filters'?label(target):target
 let actual=group==='Preference'?q.mood:q.issue?'Clarify':label(out.map(m=>m.id).sort().join(''))
 return ['Q'+String(i+1).padStart(2,'0'),group,input,expected,actual,actual===expected?'Pass':'Miss']
})
console.table(results.filter(r=>r[5]==='Miss'))
console.log(results.filter(r=>r[5]==='Pass').length,'passes out of',cases.length)
let count=0
for(const b of [100,131,132,149,150,174,175,187,188,224,225,239,240,250,261,262,280,300])
for(const t of [10,15,16,18,19,20,21,22,24,25,31,32,33,40])
for(const d of ['Veg','Non-veg','Any']){
 const q=parse((d==='Any'?'':d)+' lunch ₹'+b+' in '+t+' min')
 assert.equal(q.issue,'');assert.equal(q.diet,d);assert.equal(q.budget,b);assert.equal(deadline(q),t)
 for(const sort of ['Best fit','Fastest','Lowest bill']){
 let all=menu.filter(m=>(d==='Any'||d===m.diet)&&m.price+m.delivery+m.pack+m.fees<=b&&m.high<=t)
 assert.deepEqual(find(q,sort).map(m=>m.id).sort(),all.map(m=>m.id).sort());count++
 }
}
console.log('Menu comparisons passed:',count)
fs.writeFileSync(require('node:path').join(__dirname,'../evidence/queries.json'),JSON.stringify(results,null,2)+'\n')
assert.equal(results.filter(row=>row[5]==='Pass').length,38)

