import {SITE_CONTACT} from './data/siteContact'
import {combo,countries,display,undecided,type Place} from './places'
import {tours} from './data/tours'
import {track,sourceLine} from './analytics'
const form=document.querySelector<HTMLFormElement>('#plan')!
const get=(id:string)=>document.getElementById(id)!
const field=(name:string)=>form.elements.namedItem(name) as HTMLInputElement
const select=(name:string)=>form.elements.namedItem(name) as HTMLSelectElement
const panes=[...form.querySelectorAll<HTMLFieldSetElement>('form > fieldset')]
const params=new URLSearchParams(location.search)
const slug=params.get('trip')||params.get('campaign')||''
const initialTier=params.get('tier')||''
const interest=(params.get('interest')||'').slice(0,170)
const dest=params.getAll('dest').join(', ').slice(0,90)
const key='tn:concierge:v2:'+JSON.stringify([slug,interest,dest,initialTier])
const labels:Record<string,string>={trip:'Selected trip',destinations:'Destinations',leavingFrom:'Leaving from',timing:'Travel dates',travelFlexibility:'Date flexibility',travelStartDate:'Start date',travelEndDate:'End date',travellers:'Number of travellers',passports:'Passports',profile:'Traveller profile',tier:'Experience tier',stay:'Stay preference',splitDetails:'Stay split',support:'Services',interest:'Interests',notes:'Comfort preferences',fullname:'Full name',email:'Email',contact:'Preferred contact',phone:'Phone'}
let step=0,message=''
const types={ordinary:'Ordinary/Standard',official:'Official/Service',diplomatic:'Diplomatic',emergency:'Emergency/Travel Document',other:'Other'}
type Passport={country:string,type:keyof typeof types|''}
const origin=combo(get('origin'),'Leaving from (required)','leavingFrom', {country:''})
let stops:Array<()=>Place>=[],docs:Array<()=>Passport>=[]
function group(pass:boolean,items:any[]){
 const root=get(pass?'passports':'destinations')
 root.replaceChildren()
 if(pass)docs=[];else stops=[]
 items.forEach((p,i)=>{
 const row=document.createElement('div'),left=document.createElement('div')
 root.append(row);row.append(left)
 const read=combo(left,pass?'Passport Country '+(i+1):'Destination '+(i+1),(pass?'country':'destination')+i,p,pass,!pass&&!i&&items.length===1)
 if(pass){
 row.className='pair'
 const label=document.createElement('label'),sel=document.createElement('select')
 label.textContent='Passport Type '+(i+1);sel.name='passport'+i;sel.required=true
 sel.add(new Option('Choose passport type',''))
 for(const [key,v] of Object.entries(types))sel.add(new Option(v,key))
 sel.value=p.type||'';label.append(sel);row.append(label)
 docs.push(()=>({country:read().country,type:sel.value as Passport['type']}))
 }else stops.push(read)
 if(items.length>1){
 const button=document.createElement('button');button.type='button';button.textContent='Remove '+(pass?'passport ':'destination ')+(i+1)
 button.onclick=()=>{group(pass,(pass?docs:stops).map(f=>f()).filter((_,j)=>i!==j));update();get(pass?'addPassport':'addStop').focus({preventScroll:true})}
 root.append(button)
 }
 })
}
const blank={country:''}
function appendRow(pass:boolean){
 const items=(pass?docs:stops).map(f=>f())
 if(!pass&&items.length>=3)return
 group(pass,[...items,blank]);update();field((pass?'country':'destination')+items.length).focus()
}
get('addPassport').onclick=()=>appendRow(true)
get('addStop').onclick=()=>appendRow(false)
form.querySelectorAll<HTMLButtonElement>('.counter button').forEach((b,i)=>b.onclick=()=>{const t=field('travellers');i?t.stepUp():t.stepDown();update()})
const flex=()=>field('travelFlexibility').value
const start=field('travelStartDate'),end=field('travelEndDate')
function dateMode(){
 const monthly=flex()==='month'||flex()==='flexible'
 const hide=get('dates').hidden=!flex()||flex()==='still_deciding'
 const now=new Date(),today=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
 for(const [i,d] of [start,end].entries()){
 d.type=monthly?'month':'date';d.disabled=hide;d.required=!hide&&(!i||!monthly)
 d.previousElementSibling!.textContent=monthly?(i?'Through month (optional)':'Starting month'):(i?'End date':'Start date')
 d.min=today.slice(0,monthly?7:10)
 }
 if(start.value>start.min)end.min=start.value
}
function timing(){
 if(get('dates').hidden)return flex()?'Still deciding':''
 const month=flex()!=='exact'
 const dates=[start.value,end.value].filter(Boolean).map(s=>new Date(s+(month?'-01':'')+'T12:00').toLocaleDateString('en-GB',{day:month?undefined:'numeric',month:month?'long':'short',year:'numeric'}))
 return dates.length?dates.join(' – ')+(month?' ('+(flex()==='month'?'approximate':'flexible')+')':''):''
}
function chooseTrip(){
 const codes=select('trip').selectedOptions[0]?.dataset.codes
 group(false,codes?codes.split(' ').map(c=>countries.find(p=>p.code===c)):[{country:field('trip').value==='help'?undecided:''}])
}
function state(){
 const answers=new FormData(form)
 return {step,answers:Object.fromEntries([...new Set(answers.keys())].map(k=>[k,answers.getAll(k)])),selectedTrip:field('trip').value,travellers:Number(field('travellers').value),destinations:stops.map(f=>f()),passports:docs.map(f=>f()),leavingFrom:origin(),travelFlexibility:flex(),...(flex()==='exact'?{travelStartDate:start.value,travelEndDate:end.value}:!start.disabled?{travelMonthRange:[start.value,end.value].filter(Boolean).join('/')}:{} )}
}
function restore(){
 group(true,[blank])
 if([...select('trip').options].some(o=>o.value===slug))field('trip').value=slug
 chooseTrip()
 if(dest&&!slug)field('destination0').value=dest
 field('interest').value=interest
 if(['0','1','2'].includes(initialTier))field('tier').value=initialTier
 try{
 const saved=JSON.parse(sessionStorage.getItem(key)||'null')
 if(!saved||!saved.answers)return
 group(true,saved.passports);group(false,saved.destinations.slice(0,3))
 field('travelFlexibility').value=saved.travelFlexibility;dateMode()
 for(const input of form.querySelectorAll<HTMLInputElement>('input,select,textarea')){
 const list=saved.answers[input.name]||[]
 if(input.type==='checkbox')input.checked=list.includes(input.value)
 else input.value=list[0]||''
 }
 step=[0,1,2,3].includes(saved.step)?saved.step:0
 for(let i=0;i<step;i++)if(!validate(i,false)){step=i;break}
 document.dispatchEvent(new Event('restored'));track('plan_draft_restored')
 }catch{get('draft').textContent='Draft storage is unavailable in this browser.'}
}
let timer=0
function save(){
 try{sessionStorage.setItem(key,JSON.stringify(state()));clearTimeout(timer);timer=window.setTimeout(()=>track('plan_draft_saved'),800)}
 catch{get('draft').textContent='Draft storage is unavailable in this browser.'}
}
function update(){
 dateMode()
 get('split').hidden=field('splitDetails').disabled=field('stay').value!=='mix'
 if(field('splitDetails').disabled)field('splitDetails').value=''
 get('addStop').hidden=stops.length>=3||[undecided,'Worldwide bespoke request'].includes(stops[0]().country)
 get('dateHint').textContent=timing()||'Choose exact dates or a month. You can also decide later.'
 const opt=select('trip').selectedOptions[0],tour=tours.find(t=>t[0]===opt.value)
 get('tripInfo').textContent=tour?tour[4]:opt.dataset.codes?'We’ve added the countries for this trip. You can adjust your stops below.':opt.value==='help'?'Choose a destination later with your concierge.':'Start from scratch or choose a tour to fill in your stops.'
 const link=get('tourRead') as HTMLAnchorElement
 link.href=tour?'/campaigns#'+opt.value:opt.dataset.codes?'/campaigns/'+opt.value:'/campaigns#tours'
 link.textContent=opt.dataset.codes?'Read about this trip':'Read about these tours'
 paint();save()
}
function rows(el:HTMLElement,keys:string[]){
 el.replaceChildren()
 const s=state()
 const v:Record<string,string>={...Object.fromEntries(Object.entries(s.answers).map(([k,v])=>[k,v.join(', ').trim()])),trip:select('trip').selectedOptions[0].text+(s.selectedTrip?' ('+s.selectedTrip+')':''),destinations:s.destinations.map(display).filter(Boolean).join('; '),leavingFrom:display(s.leavingFrom),timing:timing(),passports:s.passports.map(p=>[p.country,p.type&&types[p.type]].filter(Boolean).join(' — ')).filter(Boolean).join('; '),stay:select('stay').selectedOptions[0].text,tier:field('tier').value?select('tier').selectedOptions[0].text:''}
 const result:string[]=[]
 for(const k of keys){
 if(['travelFlexibility','travelStartDate','travelEndDate'].includes(k))continue
 const val=v[k]
 if(!val&&(el.id==='review'||k==='splitDetails'))continue
 const dt=document.createElement('dt'),dd=document.createElement('dd')
 dt.textContent=labels[k];dd.textContent=val||'To be decided'
 el.append(dt,dd);result.push(labels[k]+': '+val)
 }
 return result
}

function paint(){
 const code=document.querySelector<HTMLSelectElement>('.currency')!.value
 const rate=JSON.parse(document.body.dataset.rates!)[code]
 const fmt=(amount:string)=>new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(Number(amount)*rate)
 for(const o of select('tier').querySelectorAll<HTMLOptionElement>('[data-low]')){
 const {low,high,name}=o.dataset
 o.text=name+' · '+(high==='0'?'Above '+fmt(low!):fmt(low!)+' – '+fmt(high!))+' '+code
 }
 get('hint').textContent=select('tier').selectedOptions[0]?.dataset.hint||'Per person. Final billing currency confirmed at quote.'
 rows(get('summary'),['trip','destinations','leavingFrom','timing','travellers','passports','tier','stay','splitDetails'])
 if(step===3){
 message=['Hello Top Nomads, please help me plan this journey.',...rows(get('review'),Object.keys(labels)),sourceLine(),'You may contact me about this request.'].join('\n')
 }
}
function validate(index:number,show=true){
 const errors:string[]=[]
 let first:HTMLInputElement|undefined
 for(const input of panes[index].querySelectorAll<HTMLInputElement>('input,select,textarea')){
 let error=''
 if(input.name==='phone')input.required=field('contact').value!=='Email'
 if(!input.validity.valid||input.required&&!input.value.trim())error='Check '+(labels[input.name]||'contact permission').toLowerCase()+'.'
 if(input.name.startsWith('country')&&!docs[Number(input.name.slice(7))]().country)error='Choose the passport country from the list.'
 if(input.name.startsWith('passport')&&!input.value)error='Select a Passport Type.'
 if(input.name.startsWith('destination')&&!stops[Number(input.name.slice(11))]().country)error='Select destination '+(Number(input.name.slice(11))+1)+' from the list.'
 if(input.name==='leavingFrom'&&!origin().country)error='Select your departure city or country from the list.'
 if(input===start&&start.value&&start.value<start.min)error='Choose a date today or later.'
 if(input===end&&!end.disabled&&end.value&&end.value<start.value)error='The end cannot be before the start.'
 if(input.disabled)continue
 if(input.name==='phone'&&input.value&&input.value.replace(/\D/g,'').length<7)error='Enter a valid phone number.'
 if(error){
 errors.push(error);first??=input
 if(show){track('plan_validation_error',{field_name:input.name,error_reason:error});input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby','errors')}
 }
 }
 if(show){get('errors').textContent=errors.join(' ');first?.focus()}
 return !errors.length
}
function render(move=true){
 panes.forEach((pane,i)=>pane.hidden=i!==step)
 document.querySelectorAll('.progress li').forEach((li,i)=>li.setAttribute('aria-current',i===step?'step':'false'))
 get('back').hidden=!step;get('next').hidden=step===3
 get('next').textContent=step===2?'Review enquiry':'Continue'
 get('errors').textContent=''
 update()
 document.dispatchEvent(new CustomEvent("planview",{detail:step+1}))
 if(move){
 const heading=panes[step].querySelector('legend')!
 heading.tabIndex=-1;heading.focus({preventScroll:true})
 document.querySelector('.progress')!.scrollIntoView({block:'start',behavior:'instant'})
 }
}
select('trip').onchange=()=>{chooseTrip();update()}
form.oninput=e=>{
 const input=e.target as HTMLElement
 input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby')
 get('errors').textContent=''
 if(input===field('travelFlexibility'))start.value=end.value=''
 update()
}
form.onsubmit=e=>{e.preventDefault();if(step<3&&validate(step)){track('plan_step_complete',{step_number:step+1});step++;render()}}
get('back').onclick=()=>{if(step){step--;render()}}
get('clear').onclick=()=>{
 if(!confirm('Clear this trip draft?'))return
 try{sessionStorage.removeItem(key)}catch{}
 form.reset();step=0;group(true,[blank]);chooseTrip();get('draft').textContent='Draft cleared. New answers will be saved in this tab.';form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));render(false);sessionStorage.removeItem(key);window.scrollTo(0,0)
}
for(const method of ['whatsapp','email']){
 get(method==='email'?'emailLink':'whatsapp').onclick=()=>{
 const p={handoff_method:method}
 track('plan_submit_start',p);track('outbound_click',{channel:method})
 try{
 const body=encodeURIComponent(message)
 if(method==='email')location.href='mailto:'+SITE_CONTACT.email+'?subject=Travel%20enquiry&body='+body
 else{
 const target=window.open('about:blank','_blank')
 if(!target)throw Error()
 target.opener=null;target.location.href=SITE_CONTACT.whatsapp+'?text='+body
 }
 track('plan_submit_success',{...p,status:'draft_open_requested'})
 get('delivery').textContent='Send the draft in your app. If it didn’t open, copy the enquiry below.'
 }catch{track('plan_submit_failed',p);get('delivery').textContent='Unable to open your app. Copy the enquiry instead.'}
 }
}
get('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(message);get('delivery').textContent='Copied to clipboard.'}
 catch{get('delivery').textContent='Select the review text to copy it.'}
}
const send=document.querySelector<HTMLButtonElement>('#send')
if(send)send.onclick=async()=>{
 track('plan_submit_start',{handoff_method:'api'});send.disabled=true
 try{const response=await fetch('/api/enquire',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,email:field('email').value})})
 if(!response.ok||!(await response.json()).sent)throw Error()
 track('plan_submit_success',{handoff_method:'api'});get('delivery').textContent='Enquiry received. Thank you.'
 sessionStorage.removeItem(key)
 }catch{track('plan_submit_failed',{handoff_method:'api'});send.disabled=false;get('delivery').textContent='Delivery could not be confirmed. Please use WhatsApp or your email app.'}
}
document.addEventListener('currencychange',paint)
document.addEventListener('consentchange',paint);restore();render(false)
