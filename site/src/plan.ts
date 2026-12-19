import {SITE_CONTACT} from './data/siteContact'
import {APPLY_COUNTRIES} from './data/enquiryOptions'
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
const key='tn:concierge:v1:'+JSON.stringify([slug,interest,dest,initialTier])
const labels:Record<string,string>={trip:'Trip slug',destination:'Destination',departure:'Leaving from',timing:'Travel dates',flexibility:'Date flexibility',travellers:'Number of travellers',country:'Passport Country',passport:'Passport Type',profile:'Traveller profile',tier:'Experience tier',stay:'Stay preference',support:'Services',interest:'Interests',notes:'Comfort preferences',fullname:'Full name',email:'Email',contact:'Preferred contact',phone:'Phone'}
let step=0,message=''
const data=()=>new FormData(form)
const values=()=>Object.fromEntries([...new Set(data().keys())].map(k=>[k,data().getAll(k).map(String)]))
function chooseTrip(){
 const opt=select('trip').selectedOptions[0]
 field('destination').value=opt?.dataset.place||''
 field('timing').value=opt?.dataset.date||''
 field('interest').value=''
}
function restore(){
 if([...select('trip').options].some(o=>o.value===slug)){field('trip').value=slug;chooseTrip()}
 if(dest)field('destination').value=dest
 field('interest').value=interest
 if(['0','1','2'].includes(initialTier))field('tier').value=initialTier
 try{
 const saved=JSON.parse(sessionStorage.getItem(key)||'null')
 if(!saved)return
 for(const input of form.querySelectorAll<HTMLInputElement>('input,select,textarea')){
 const list=saved.answers[input.name]||[]
 if(input.type==='checkbox')input.checked=list.includes(input.value)
 else input.value=list[0]||''
 }
 step=[0,1,2,3].includes(saved.step)?saved.step:0
 for(let i=0;i<step;i++)if(!validate(i,false)){step=i;break}
 }catch{get('draft').textContent='Draft storage is unavailable in this browser.'}
}
function save(){
 try{sessionStorage.setItem(key,JSON.stringify({answers:values(),step}))}
 catch{get('draft').textContent='Draft storage is unavailable in this browser.'}
}
function rows(el:HTMLElement,keys:string[]){
 el.replaceChildren()
 const v=values()
 const result:string[]=[]
 for(const k of keys){
 let val=v[k]?.join(', ').trim()||''
 if(k==='tier'&&val)val=select(k).selectedOptions[0].text
 if(k==='trip'&&!val)val='Bespoke trip'
 if(!val&&el.id==='review')continue
 const dt=document.createElement('dt'),dd=document.createElement('dd')
 dt.textContent=labels[k];dd.textContent=val||'To be decided'
 el.append(dt,dd)
 result.push(labels[k]+': '+val)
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
 rows(get('summary'),['trip','destination','timing','travellers','country','passport','tier'])
 if(step===3){
 message=['Hello Top Nomads, please help me plan this journey.',...rows(get('review'),Object.keys(labels)),'You may contact me about this request.'].join('\n')
 get('whatsapp').setAttribute('href',SITE_CONTACT.whatsapp+'?text='+encodeURIComponent(message))
 get('emailLink').setAttribute('href','mailto:'+SITE_CONTACT.email+'?subject=Travel%20enquiry&body='+encodeURIComponent(message))
 }
}
function validate(index:number,show=true){
 const errors:string[]=[]
 let first:HTMLInputElement|undefined
 for(const input of panes[index].querySelectorAll<HTMLInputElement>('input,select,textarea')){
 let error=''
 if(input.name==='phone')input.required=field('contact').value!=='Email'
 if(!input.validity.valid||input.required&&!input.value.trim())error='Check '+(labels[input.name]||'contact permission').toLowerCase()+'.'
 if(input.name==='country'){
 const found=APPLY_COUNTRIES.find(x=>x.toLowerCase()===input.value.trim().toLowerCase())
 if(found)input.value=found
 else error='Select a Passport Country from the list.'
 }
 if(input.name==='passport'&&!input.value)error='Select a Passport Type.'
 if(input.name==='phone'&&input.value&&input.value.replace(/\D/g,'').length<7)error='Enter a valid phone number.'
 if(error){
 errors.push(error);first??=input
 if(show){input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby','errors')}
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
 paint()
 if(move){
 const heading=panes[step].querySelector('legend')!
 heading.tabIndex=-1;heading.focus({preventScroll:true})
 document.querySelector('.progress')!.scrollIntoView({block:'start',behavior:'instant'})
 save()
 }
}
select('trip').onchange=()=>{chooseTrip();paint();save()}
form.oninput=e=>{
 const input=e.target as HTMLElement
 input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby')
 get('errors').textContent=''
 get('draft').textContent='Your draft is saved in this browser tab.';paint();save()
}
form.onsubmit=e=>{e.preventDefault();if(step<3&&validate(step)){step++;render()}}
get('back').onclick=()=>{if(step){step--;render()}}
get('clear').onclick=()=>{
 if(!confirm('Clear this trip draft?'))return
 try{sessionStorage.removeItem(key)}catch{}
 form.reset();step=0;chooseTrip();get('draft').textContent='Draft cleared. New answers will be saved in this tab.';form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));paint();render(false);window.scrollTo(0,0)
}
get('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(message);get('delivery').textContent='Copied to clipboard.'}
 catch{get('delivery').textContent='Select the review text to copy it.'}
}
const send=document.querySelector<HTMLButtonElement>('#send')
if(send)send.onclick=async()=>{
 send.disabled=true
 try{const response=await fetch('/api/enquire',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,email:field('email').value})})
 if(!response.ok||!(await response.json()).sent)throw Error()
 get('delivery').textContent='Enquiry received. Thank you.'
 sessionStorage.removeItem(key)
 }catch{send.disabled=false;get('delivery').textContent='Delivery could not be confirmed. Please use WhatsApp or your email app.'}
}
document.addEventListener('currencychange',paint)
restore();render(false)
