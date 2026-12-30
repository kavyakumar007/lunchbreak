const $=id=>document.getElementById(id), panel=$('panel')
const prompts=["Light veg lunch under ₹250 in 20 min","Filling veg lunch, ₹250, 35 min break, 10 min to eat","Chicken under ₹250 in 20 min","Veg under ₹120 in 15 min"]
window.addEventListener("hashchange",()=>location.reload())
const study=["#browse","#smart"].includes(location.hash)
let smart=location.hash!=="#browse",text=study?"":prompts[0],normal="",q=parse(text),dirty=false
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function show(title,body){
 panel.innerHTML='<div class="row"><h2 id="dialogTitle">'+title+'</h2><button class="close" aria-label="Close" onclick="panel.close()">×</button></div>'+body
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
panel.onclick=e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left||e.target===panel&&e.clientX>panel.getBoundingClientRect().right)panel.close()}
const photo=m=>'<div class="photo" style="--x:'+m.id%3*50+'%;--y:'+Math.floor(m.id/3)*50+'%"><span class="badge"><i class="dot '+(m.diet==='Veg'?'':'red')+'"></i>'+m.diet+'</span><span class="star"><span>★</span>'+m.rating.toFixed(1)+'</span></div>'
function render(){
 dirty=false
 $('query').value=smart?text:normal
 $('query').placeholder=smart?'Try a dish, a budget and a time limit':'Search by dish or restaurant'
 $('go').textContent=smart?'Find meals →':'Search menu →'
 $('headline').innerHTML=smart?'What fits your <em>lunch break?</em>':'What are you <em>craving?</em>'
 for(let id of ['smart','browse']){let on=(id==='smart')===smart;$(id).classList.toggle('on',on);$(id).setAttribute('aria-pressed',on)}
 $('samples').innerHTML='Try '+(smart?["Light & quick","Between classes","Chicken lunch","Tight budget"]:["All dishes","Thali","Paneer","Chicken"]).map((l,i)=>'<button onclick="sample('+i+')">'+l+'</button>').join('')
 let cap=deadline(q)
 $('samples').hidden=study;if(study){$('about').textContent="Exit test";$('about').onclick=()=>location.hash=""}
 let tags=[q.budget!==null?'Up to ₹'+q.budget+' total':'Any budget',cap!==null?'≤ '+cap+' min delivery':'Any time',q.diet==='Any'?'Any diet':q.diet+' only',q.dish,q.mood==='Any'?'':q.mood+' preferred'].filter(Boolean)
 $('filters').innerHTML=smart&&!q.issue?tags.map(t=>'<button class="tag" onclick="edit()">'+esc(t)+'</button>').join('')+'<button class="edit" onclick="edit()">Edit filters</button>':''
 let blank=smart&&study&&!text
 let list=smart?find(q,$('sort').value):menu.filter(m=>(m.name+' '+m.shop+' '+m.aliases).toLowerCase().includes(normal.trim().toLowerCase()))
 let info=smart?(q.eat&&!q.issue?q.time+' min break − '+q.eat+' min to eat = '+cap+' min for delivery. ':'')+'Bills include fees. We check the latest estimated arrival.':'Menu prices exclude fees. Open each dish to check the full bill.'
 $('sort').hidden=!smart||!list.length
 $('summary').innerHTML=list.length?'<h2>'+list.length+(smart?(list.length===1?' meal fits':' meals fit'):(list.length===1?' dish':' dishes'))+'</h2><p class="muted">'+info+'</p>':''
 $('results').innerHTML=list.map(m=>'<button class="card" onclick="detail('+m.id+')">'+photo(m)+'<div class="inside"><strong>'+m.name+'</strong><div class="meta">'+m.shop+'<i></i>'+m.low+'–'+m.high+' min</div><div class="row bill"><span><b>₹'+(smart?m.total:m.price)+'</b> <small>'+(smart?'incl. fees':'before fees')+'</small></span><span class="arrow">↗</span></div>'+(smart?'<div class="note">'+[q.mood!=='Any'&&m.tags.includes(q.mood)?q.mood+' pick':'',q.budget!==null?(m.total===q.budget?'At budget':'₹'+(q.budget-m.total)+' left'):'',q.eat?(q.time-m.high)+' min to eat':cap!==null?(cap===m.high?'At time limit':(cap-m.high)+' min spare'):''].filter(Boolean).join(' · ')+'</div>':'')+'</div></button>').join('')
 $('fallback').hidden=!!list.length||blank
 if(blank){$('summary').innerHTML='<p>Enter your lunch request to get started.</p>';return}
 if(!list.length){
 let title=smart?(q.issue?'Let’s check your request':'No meals fit both limits'):'No dishes found'
 let hint=smart?q.issue:'Try a dish name, such as “dosa”.'
 let buttons=''
 if(smart&&!q.issue){
 let choices=menu.filter(m=>relevant(m,q))
 let price=choices.filter(m=>cap===null||m.high<=cap).sort((a,b)=>a.total-b.total)[0]
 let fast=choices.filter(m=>q.budget===null||m.total<=q.budget).sort((a,b)=>a.high-b.high)[0]
 if(!choices.length){title='No matching dish';hint='No dish matches that combination in this sample menu.'}
 else{
 title='No meal fits your limits'
 hint='Your filters are unchanged. '
 if(price)buttons+='<button class="outline" onclick="adjust('+price.total+',null)">Raise budget to ₹'+price.total+'</button>'
 if(fast)buttons+='<button class="outline" onclick="adjust(null,'+(fast.high+q.eat)+')">Allow '+fast.high+' min delivery</button>'
 let m=price||fast||choices.slice().sort((a,b)=>a.total-b.total)[0]
 hint+=m.name+' costs ₹'+m.total+' with fees and takes '+m.low+'–'+m.high+' minutes.'+(!buttons?' You’d have to change both limits.':'')
 }
 buttons+='<button class="outline" onclick="edit()">Edit filters</button>'
 }
 $('fallback').innerHTML='<div class="empty" role="status"><h2>'+title+'</h2><p>'+hint+'</p>'+buttons+(study?"":'<button class="outline" onclick="sample(0)">'+(smart?'Reset to example':'Show full menu')+'</button>')+'</div>'
 }
}
function sample(i){if(smart){text=prompts[i];q=parse(text)}else normal=['','Thali','Paneer','Chicken'][i];$('sort').selectedIndex=0;render()}
function mode(b){smart=b;render()}
$('smart').onclick=()=>mode(true);$('browse').onclick=()=>mode(false)
$('sort').onchange=render
$('search').onsubmit=e=>{e.preventDefault();if(smart){text=$('query').value.trim();q=parse(text);$('sort').value=q.order||'Best fit'}else normal=$('query').value;render()}
$('query').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('search').requestSubmit()}}
$('query').oninput=()=>{dirty=true;$('results').innerHTML=$('filters').innerHTML='';$('sort').hidden=$('fallback').hidden=true;$('summary').innerHTML='<p>Press Enter to update the results.</p>'}
function sync(){
 text=[q.mood==='Any'?'':q.mood,q.diet==='Any'?'':q.diet,q.dish,'lunch',q.budget?'up to ₹'+q.budget:'',q.time?q.time+(q.eat?' min break, '+q.eat+' min to eat':' min'):''].filter(Boolean).join(' ')
 if(text==='lunch')text='Any lunch'
 render()
}
function adjust(b,t){if(b)q.budget=b;if(t)q.time=t;sync()}
function edit(){
 const box=(id,label,max)=>'<label>'+label+'<input type="number" id="f'+id+'" min="'+(id==='eat'?0:1)+'" max="'+max+'" placeholder="Any" value="'+(q[id]??'')+'"></label>'
 const sel=(id,label,values)=>'<label>'+label+'<select id="f'+id+'">'+values.map(v=>'<option '+(v===q[id]?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
 show('Edit filters','<p>Leave a limit blank to remove it. Prices include all sample fees.</p><form id="editform"><div class="fields">'+box('budget','Full budget (₹)',50000)+sel('diet','Diet',['Any','Veg','Non-veg'])+box('time','Total time (min)',1440)+box('eat','Time to eat (min)',1439)+sel('mood','Prefer',['Any',...Object.keys(examples)])+sel('dish','Dish keyword',[...new Set([q.dish||'Any','Any','khichdi','idli','wrap','salad','thali','biryani','dosa','rice','pizza'])])+'</div><p id="err" class="bad"></p><button class="action full">Update meals</button></form>')
 $('editform').onsubmit=e=>{
 e.preventDefault()
 const get=k=>$('f'+k).value
 let time=+get('time')||null,eat=+get('eat')
 if(eat&&(!time||eat>=time)){$('err').textContent='Allow more total time than eating time.';return}
 q={budget:+get('budget')||null,time,eat,diet:get('diet'),mood:get('mood'),dish:get('dish')==='Any'?'':get('dish'),issue:''}
 panel.close();sync()
 }
}
function detail(id){
 let m=menu.find(x=>x.id===id)
 let lines=[['Dish price',m.price],['Delivery',m.delivery],['Packaging',m.pack],['Taxes & platform fee',m.fees]].map(([a,b])=>'<div class="row"><span>'+a+'</span>₹'+b+'</div>').join('')
 show(m.name,photo(m)+'<p>'+m.shop+' · '+m.low+'–'+m.high+' min · '+m.tags.split(' ').join(' / ')+'</p>'+lines+'<hr><div class="row"><b>Total bill</b><b>₹'+m.total+'</b></div>'+(smart?'<p class="hint">We checked ₹'+m.total+(q.budget?' against your ₹'+q.budget+' budget':' including all fees')+' and used '+m.high+' min, the slower end of the estimate.'+(q.eat?' That leaves at least '+(q.time-m.high)+' min to eat if delivery stays within the estimate.':'')+'</p>':'')+'<button class="action full" onclick="pick('+id+')">Choose this meal</button><small>Demo only. Delivery times are estimates.</small>')
}
function pick(id){
 let m=menu.find(x=>x.id===id)
 show('Meal selected','<p>'+m.name+' · ₹'+m.total+' total · '+m.low+'–'+m.high+' min</p><p class="hint">This is a simulated choice. No order was placed.</p><h3>Did this fit your break?</h3><p>Record your feedback on this device. Please skip personal details.</p><form id="feedback"><div class="fields"><label class="wide">Your choice<select id="help"><option>Yes</option><option>No</option><option>Unsure</option></select></label><label class="wide">What was confusing or missing?<input maxlength="240" id="comment" placeholder="Optional"></label></div><button class="action full">Save feedback file</button></form><button class="full" onclick="panel.close()">Back to meals</button>')
 $('feedback').onsubmit=e=>{e.preventDefault();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({mode:smart?'Smart search':'Browse menu',dish:m.name,total:m.total,latest:m.high,fit:$('help').value,comment:$('comment').value},null,2)],{type:'application/json'}));a.download='lunchbreak-feedback.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);panel.close()}
}
function about(){
 show('Why Lunchbreak?','<p>An independent Swiggy concept for students and office workers ordering lunch between commitments.</p><h3>What we’re testing</h3><p>Can people choose a meal faster if they see the full bill and the time left to eat before opening the cart?</p><h3>Try the same task two ways</h3><p>Find a filling vegetarian lunch for ₹250 in a 35-minute break. Keep 10 minutes to eat.</p><p><b>Browse menu</b> shows dish prices. Open the veg thali and see how ₹209 becomes ₹262.</p><p><b>Smart search</b> uses a 25-minute delivery limit. Try “Between classes” and compare the ₹175 dosa with the ₹225 paneer wraps. Then try “Tight budget” to see how search handles a miss.</p><p class="hint">Compare time to a valid choice, budget or ETA misses, and trust in the estimate. Eight simulated student profiles exposed six failures in 16 requests. All 16 now pass on replay. Real user testing is still pending.</p><button class="outline" onclick="logic()">See how ranking works</button> <button class="outline" onclick="review()">View test results</button><button class="action full" onclick="panel.close();mode(true);sample(1)">Try the lunch break</button><hr><h3>Run a user test</h3><p>Start with a blank search and hide examples. Use a fresh start for each task.</p><div class="row"><a href="#browse">Start with menu</a><a href="#smart">Start with search</a></div>')
}
function logic(){
 show('How ranking works','<h3>1. Read the limits</h3><p>Rules extract rupees, minutes, a diet and known dish words. “Under” and “within” include the limit. “Less than” and “below” exclude it. Try “cheapest” or “fastest” to change the order. Review the filters before choosing. Unsupported wording can be missed.</p><h3>2. Check the bill and the clock</h3><p>Add delivery, packaging, taxes and platform fees. Subtract eating time from the break and check the upper delivery estimate. Only meals within both limits qualify.</p><h3>3. Rank the matches</h3><p>A small local classifier compares your words with '+train.length+' labelled examples. The three nearest phrases vote for Light, Hearty, Comfort or Spicy. Weak matches get no preference. Ratings, speed and price decide the remaining order.</p><p class="hint">Preferences are subjective. We can’t verify allergens, ingredients or nutrition. All menu data is simulated. No account, live location or external AI service is used.</p><button class="outline" onclick="panel.close()">Back to meals</button>')
}
function review(){
 show('Student simulations','<p>Eight fictional students each made two requests. These are reproducible software tests. No people were surveyed or timed.</p><p class="hint"><b>10 of 16 passed initially. All 16 passed after fixes.</b> These same prompts guided the changes. Try an example below.</p><div id="trials"></div><button class="full" onclick="about()">Back to project brief</button>')
 const trials=[
 ['Asha','A shorter lab break leaves only 18 minutes for delivery.','Veg lunch ₹200, 28 min break, 10 min to eat'],
 ['Ravi','“Less than ₹150” must exclude the ₹150 lemon rice.','Veg meal for less than ₹150 in 20 minutes'],
 ['Meher','A mixed Hindi and English request signals a light meal.','Kuch halka veg, 200 rupaye mein, 20 min'],
 ['Kabir','The sample menu cannot verify dairy restrictions.','Chicken salad without dairy under ₹250'],
 ['Tara','A strong appetite should favour a filling meal.','I am famished, veg lunch for ₹250 in 25 min'],
 ['Dev','The fastest delivery should come first.','Fastest veg lunch within ₹250 in 25 min'],
 ['Isha','An allergy requires checking with the restaurant.','I have a peanut allergy, veg for ₹200'],
 ['Noor','A small snack should favour lighter dishes.','I only want to nibble, veg ₹180 in 20 min']
 ]
 for(const [name,goal,query] of trials){
 const p=document.createElement('p'), b=document.createElement('button')
 p.textContent=goal;b.textContent='Try '+name+'’s search →';b.className='outline'
 b.onclick=()=>{panel.close();smart=true;$('query').value=query;$('search').requestSubmit()}
 $('trials').append(p,b,document.createElement('hr'))
 }
}
$('about').onclick=about;$('logic').onclick=logic;render()

