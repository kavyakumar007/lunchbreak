// Lunchbreak | one-person, illustrative menu for a single delivery area.
// id (image), name, kitchen, item, delivery, packing, tax + platform, earliest, latest, rating, diet, preference tags, aliases.
const menu=[
[4,"Homestyle veg thali","Ghar Ka Dabba",209,25,12,16,18,25,4.6,"Veg","Hearty Comfort","thali roti chapati north indian paneer rice dal"],
[5,"Dum chicken biryani","The Handi Co.",219,19,9,14,24,33,4.7,"Non-veg","Hearty Spicy","biryani biriyani rice chicken"],
[2,"Paneer tikka wraps","Roll Society",179,23,10,13,19,25,4.5,"Veg","Hearty Spicy","paneer tikka roll rolls wrap wraps"],
[0,"Moong dal khichdi","Ghar Ka Dabba",149,19,8,12,14,19,4.8,"Veg","Light Comfort","dal khichdi khichadi rice bowl"],
[8,"Margherita pizza","Slice Street",229,24,12,15,23,32,4.3,"Veg","Hearty","pizza margherita cheese"],
[1,"Idli & sambar","Tiffin Corner",99,18,6,9,11,16,4.6,"Veg","Light Comfort","south indian idli idlis sambar sambhar"],
[3,"Grilled chicken salad","Garden Grill",199,19,9,13,15,20,4.7,"Non-veg","Light","grilled chicken salad bowl"],
[6,"Masala dosa","Tiffin Corner",139,18,8,10,16,22,4.4,"Veg","Hearty Spicy","south indian dosa dosas masala"],
[7,"Lemon rice","Rice & Spice",119,15,6,10,14,20,4.5,"Veg","Light Comfort","south indian lemon rice bowl"]
].map(([id,name,shop,price,delivery,pack,fees,low,high,rating,diet,tags,aliases])=>({id,name,shop,price,delivery,pack,fees,low,high,rating,diet,tags,aliases,total:price+delivery+pack+fees}))

// Small supervised text classifier. Learn IDF from labelled examples and vote over nearest neighbours.
// Only affects ordering. No learned or generated value can set the bill, diet or ETA.
const examples={
Light:["something light","light meal","lite food","a small bite","quick bite","won't weigh me down","not too heavy","not heavy","small portion","easy on my stomach","a light snack","keep it light","halka khana","kuch halka","feeling a bit full","something fresh","don't want to feel sleepy","not too filling","just a snack","a little nibble","bite sized nibbles"],
Hearty:["very hungry","really hungry","starving","a big lunch","filling meal","very filling","need a full meal","keep me full","large portion","substantial food","big appetite","hungry enough to eat a horse","heavy lunch","pet bhar","bahut bhook lagi","something hearty","skipped breakfast","feeling famished","absolutely ravenous"],
Comfort:["tastes like home","homemade","home style","like mom makes","comfort food","ghar ka khana","ghar jaisa","homely food","feeling homesick","a warm meal","something comforting","a cozy bowl","something simple","like my mum cooks"],
Spicy:["spicy","extra spicy","chilli kick","hot and spicy","teekha","chatpata","mirchi","fiery food","lots of spice","full of masala","bold flavours","something with a kick"]
}
function words(s){return s.toLowerCase().replace(/[’']/g,'').match(/[a-z]+/g)||[]}
function features(s){
 const t=words(s).filter(x=>!('a the and in to an i some something for lunch mins min minutes minute rupees rs under within meal food me want need my it please like of is am that feels'.split(' ').includes(x)))
 const out={}
 for(const w of t){out[w]=2;let b='^'+w+'$';for(let j=0;j<b.length-2;j++)out[b.slice(j,j+3)+'#']=0.48}
 return out
}
const train=Object.entries(examples).flatMap(([label,arr])=>arr.map(t=>({label,f:features(t)})))
const df=new Map()
for(const {f} of train)for(const k of Object.keys(f))df.set(k,(df.get(k)||0)+1)
function vector(f){
 let v={},sum=0
 for(const [k,n] of Object.entries(f))if(df.has(k)){v[k]=n*Math.log(1+train.length/df.get(k));sum+=v[k]**2}
 for(let k in v)v[k]/=Math.sqrt(sum)
 return v
}
train.forEach(row=>row.v=vector(row.f))
function classify(s){
 const v=vector(features(s))
 const top=train.map(({label,v:w})=>({label,sim:Object.keys(v).reduce((s,k)=>s+v[k]*(w[k]||0),0)})).sort((a,b)=>b.sim-a.sim).slice(0,3)
 let scores={}
 for(const {label,sim} of top)scores[label]=(scores[label]||0)+sim**2
 return top[0].sim>=.52 ? Object.keys(scores).sort((a,b)=>scores[b]-scores[a])[0]:'Any'
}
const common=new Set(words('veg nonveg shakahari mein mein andar ke chahiye khana do i my have is for under up to than until no max less including with within below budget a an around only and or the want would like can get in any meal food meals dinner breakfast lunch delivery deliver order break min meeting starts class next in save leave reserve keep eat eating takes takes minutes time total price rupees rs inr please all fees included including charges comes arrives need something me it should be that costs cost by ready before quick fast cheap option options show find for minutes for lunch dishes takeaway spend give at most'))
const keywords=new Set(menu.flatMap(m=>m.aliases.split(' ')))
function parse(input){
 let s=input.toLowerCase().replace(/[’']/g,'').replace(/(\d),(\d{3})/g,'$1$2').replace(/\bhalf an hour\b/g,'30 min').replace(/\bhalf hour\b/g,'30 min').replace(/\bnon[- ]?veg(etarian)?\b/g,'nonveg').replace(/(\d+)[ -]*(minutes?|mins?|m)\b/g,'$1 min').replace(/\bvegg?ie\b|\bvegetarian\b/g,'veg').replace(/(\d+)\s*\/-/g,'₹$1')
 let q={budget:null,time:null,eat:0,diet:"Any",mood:"Any",dish:"",issue:""}
 const stop=issue=>({...q,issue})
 const cheap=/\b(cheapest|lowest (?:price|bill|cost)|least expensive)\b/.test(s)
 const quick=/\b(fastest|quickest|soonest|earliest delivery)\b/.test(s)
 if(cheap&&quick)return stop("Which matters more, lowest price or fastest delivery?")
 q.order=cheap?"Lowest bill":quick?"Fastest":"Best fit"
 s=s.replace(/\b(cheapest|lowest (?:price|bill|cost)|least expensive|fastest|quickest|soonest|earliest delivery)\b/g,' ').trim()
 if(s==="any lunch"||(!s&&(cheap||quick)))return q
 if(!s.trim())return stop("Describe a meal or enter your budget and delivery time.")
 s=s.replace(/meat[- ]free/g,"veg").replace(/no more than/g,"up to").replace(/(?:not|nothing) too heavy/g,"light")
 if(/allerg|intoleran|\b(free|safe|nut|nuts|cashews?|sesame|shellfish|milk|groundnuts?|peanuts?|dairy|gluten|lactose|celiac|coeliac|vegan|jain|halal|kosher|sugar|diabetic|keto|calories|kcal|protein|salt|oil|onion|garlic|egg|eggs|mild|low|healthy)\b|without|avoid|exclude|no spice|no chilli|not (too )?spicy|no masala|less spicy/.test(s))return stop("This sample menu can’t verify ingredients or nutrition. Check directly with the restaurant before choosing.")
 if(/\b(for|serves?|feeding)\s*(?:two|three|four|[2-9])\b(?!\s*min)|\bpeople\b|per person|each\b/.test(s))return stop("This demo prices one meal for one person. Try an individual budget and delivery limit.")
 if(/\b(twenty|thirty|forty|fifty|sixty|hundred|thousand|two|three|four|five|ten|fifteen)\b/.test(s))return stop("Please use digits for one person’s budget and time. Try ₹250 in 20 min.")
 if(/\b(for|serves?|feeding)\s*(two|three|four|[2-9])\b(?!\s*min)|\bpeople\b|per person|each\b|\d\s*[ap]\.?m\.?\b|\d:\d|hours?|\d\.\d|-\s*\d|\d\s*to\s*\d|\d\s*(stars?|rating)|\b(by|before)\s*\d+(?!\d)(?!\s*min)/.test(s.replace(/\bi am\b/g,'i')))return stop("Use one meal, a whole rupee limit and a duration in minutes. Clock times, ranges and rating filters aren’t supported.")
 s=s.replace(/no meat|no chicken|no nonveg|not nonveg|meatless|meat[- ]free/g,'veg').replace(/not (too )?heavy/g,'light').replace(/not too filling/g,'light')
 if(/\b(no|not|dont want|anything but|except|or|only if)\b/.test(s.replace('dont want to feel sleepy','')))return stop("I’m unsure which items to include. Try one dish or diet, a budget and a time limit.")
 const nv=/\b(nonveg|chicken|meat)\b/.test(s),v=/\b(veg|shakahari)\b/.test(s)
 if(nv&&v)return stop("Choose one diet for this search. I found both veg and non-veg.")
 q.diet=nv?'Non-veg':v?'Veg':'Any'
 const times=Array.from(s.matchAll(/(\d+) min/g))
 let eat=times.find(m=>/^\s*(?:to eat|for (?:eating|lunch itself)|eating time)/.test(s.slice(m.index+m[0].length))||/(?:save|leave|reserve|keep|spare|eat in)\s*$/.test(s.slice(0,m.index)))
 if(times.length>2||times.length===2&&!eat)return stop("Which time is for eating? Try “35 min break, 10 min to eat”.")
 let time=times.find(m=>m!==eat)
 if(eat)q.eat=+eat[1]
 // Values are whole minutes and whole rupees. Strict comparisons use the preceding integer.
 const strict=/(?:less than|below|strictly under|<)\s*(?:₹|rs\.?|inr)?\s*$/i
 if(time)q.time=+time[1]-Number(strict.test(s.slice(0,time.index)))
 if(time&&q.time<1)return stop("No positive delivery window remains. Please enter a longer duration.")
 if(eat&&(!time||q.time<=q.eat))return stop("Eating time must be shorter than your break. Try “35 min break, 10 min to eat”.")
 let rest=s.replace(/\d+ min/g,' ')
 const nums=rest.match(/\d+/g)||[]
 if(nums.length>1||/[$€£]|usd|dollars|[0-9]k\b|above|at least|more than/.test(rest))return stop("Use a single maximum price in rupees, such as ₹250, and a duration such as 20 min.")
 if(nums.length===1){
 const b=nums[0]
 if(!/₹\s*\d|(?:inr|rs\.?|budget(?: is| of)?|under|below|less than|within|upto|up to|max|<=?)\s*₹?\s*\d|\d\s*(rs|rupees|inr|budget|bucks|max|ke andar|mein|me\b)/.test(rest)&&+b<70)return stop("Is that minutes or rupees? Use ₹ for the budget and min for the time.")
 q.budget=+b-Number(strict.test(rest.slice(0,rest.search(/\d/))))
 if(q.budget<1)return stop("Please enter a positive budget in rupees.")
 }
 if((time&&q.time===0)||(nums.length&&q.budget===0)||q.time>1440||q.budget>50000)return stop("Use a positive budget up to ₹50,000 and a delivery window up to 1,440 minutes.")
 if(/\b(burger|burgers|pasta|momos?|chinese|sandwich|fish|seafood|sushi|noodles|soup|fries|cake|coffee|paratha|poha|chole|rajma|mutton|prawns|kebab|shawarma|ice cream|ramen|maggi|pav|vada|uttapam|tacos?|mexican|beef|pork|butter chicken|fried rice|paneer butter|palak paneer|veg biryani)\b/.test(s))return stop("That dish isn’t in this small demo menu. Browse the nine dishes or try a different search.")
 q.dish=[...new Set(words(s).filter(w=>keywords.has(w)&&!['indian','bowl','masala'].includes(w)))].join(' ')
 q.mood=classify(s)
 if(!q.dish&&!q.issue&&q.mood==="Any"&&words(s).some(w=>!common.has(w)))return stop("I couldn’t identify that request. Try a dish from Browse menu, or use just a price and time.")
 if(!cheap&&!quick&&!q.dish&&q.mood==='Any'&&q.diet==='Any'&&!q.budget&&!q.time)return stop("Try a dish, a preference like “light”, or limits like “₹250 in 20 min”.")
 return q
}
const deadline=q=>q.time===null?null:q.time-q.eat
function relevant(m,q){return (q.diet==='Any'||m.diet===q.diet)&&(!q.dish||q.dish.split(' ').every(w=>m.aliases.split(' ').includes(w)))}
function find(q,sort=q.order||'Best fit'){
 if(q.issue)return []
 let cap=deadline(q)
 let eligible=menu.filter(m=>relevant(m,q)&&(q.budget===null||m.total<=q.budget)&&(cap===null||m.high<=cap))
 const fit=m=>(q.mood!=='Any'&&m.tags.includes(q.mood)?100:0)+m.rating*10-m.high*.25-m.total*.008
 return eligible.sort((a,b)=>sort==='Lowest bill'?a.total-b.total:sort==='Fastest'?a.high-b.high:fit(b)-fit(a))
}
if(typeof module!=='undefined')module.exports={parse,find,menu,deadline,classify,train}

