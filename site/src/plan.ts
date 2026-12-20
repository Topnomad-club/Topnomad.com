import {combo,display} from './places'
import {track,submit,enabled} from './analytics'
const $=(id:string)=>document.getElementById(id)!
const f=$('plan') as HTMLFormElement
const field=(n:string)=>f.elements.namedItem(n) as HTMLInputElement
const val=(n:string)=>field(n).value.trim()
const label=(n:string)=>(field(n) as unknown as HTMLSelectElement).selectedOptions[0]?.textContent||''
const types=['Ordinary / Standard','Official / Service','Diplomatic','Emergency / Travel Document','Other']
const key='tn:staging-trip-v1'
const old=JSON.parse(sessionStorage.getItem(key)||'{}')
const q=new URLSearchParams(location.search).get('trip')
const names=['travellers','trip','timing','start','end','stay','split','comfort','notes','fullname','email','phone']
let step=old.step||0,id=old.id||crypto.randomUUID().slice(0,8),lastField='',saved=false,busy=false
const clock=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
function dates(){
 const mode=val('timing'),month=mode==='month'
 $('dates').hidden=!mode||mode==='undecided'
 $('fromLabel').textContent=month?'Earliest month':'Start date'
 $('toLabel').textContent=month?'Latest month (optional)':'End date'
 for(const name of ['start','end']){
 const input=field(name);input.type=month?'month':'date';input.min=clock().slice(0,month?7:10)
 }
 if(val('start'))field('end').min=val('start')
}
for(const n of names){if(n==='start')dates();if(old.values?.[n]!=null)field(n).value=old.values[n]}
field('permission').checked=!!old.consent
const origin=combo($('origin'),'Leaving from','leavingFrom',old.origin||{})
let stops=old.stops||[{}],docs=old.passports||[{}]
let readStops=[],readDocs=[]
function record(event,props={}){track('plan_'+event,{step_number:step+1,...props})}
function draw(){
 for(const [group,items,pass] of [[$('destinations'),stops,false],[$('passports'),docs,true]] as const){
 group.replaceChildren()
 const readers=items.map((item,i)=>{
 const host=document.createElement('div');group.append(host)
 if(pass){const title=document.createElement('h3');title.textContent='Passport '+(i+1)+(i?'':' (Lead traveller)');host.append(title)}
 const area=document.createElement('div');area.className='combo';host.append(area)
 const read=combo(area,pass?'Passport Country':'Destination '+(i+1),(pass?'country':'destination')+i,item,pass,!pass&&!i)
 if(pass){
 const l=document.createElement('label');l.textContent='Passport Type'
 const s=document.createElement('select');s.name='passport'+i;s.required=true;s.add(new Option('Choose passport type',''));types.forEach(t=>s.add(new Option(t,t)));s.value=item.type||'';l.append(s);host.append(l)
 }
 if(items.length>1){
 const b=document.createElement('button');b.type='button';b.className='link';b.textContent='Remove '+(pass?'passport ':'destination ')+(i+1)
 b.onclick=()=>{sync();(pass?docs:stops).splice(i,1);record((pass?'passport':'destination')+'_remove');draw();update();$(pass?'addPassport':'addStop').focus()};host.append(b)
 }
 return read
 })
 if(pass)readDocs=readers;else readStops=readers
 }
 $('addStop').hidden=stops.length>=3;$('addPassport').hidden=docs.length>=4
}
function sync(){
 stops=readStops.map(fn=>fn())
 docs=readDocs.map((fn,i)=>({...fn(),type:val('passport'+i)}))
}
function route(){
 const list=(field('trip') as unknown as HTMLSelectElement).selectedOptions[0]?.dataset.stops
 stops=list?list.split('|').map(country=>({country})):val('trip')==='help'?[{country:'Still deciding / Help me choose'}]:[{}]
 draw()
}
if(q&&q!==old.values?.trip&&Array.from(f.querySelectorAll('[name=trip] option')).some((e:HTMLOptionElement)=>e.value===q)){
 field('trip').value=q;step=0;id=crypto.randomUUID().slice(0,8);field('permission').checked=false;route()
}else draw()
for(const pass of [true,false])$(pass?'addPassport':'addStop').onclick=()=>{
 sync();const list=pass?docs:stops;if(list.length>=(pass?4:3))return
 list.push({});draw();record((pass?'passport':'destination')+'_add');update();$((pass?'country':'destination')+(list.length-1)).focus()
}
function timing(){
 if(!val('timing')||val('timing')==='undecided')return 'Still deciding'
 const month=val('timing')==='month'
 const fmt=(s:string)=>s?new Date(s+(month?'-01':'')+'T12:00').toLocaleDateString('en-GB',{day:month?undefined:'numeric',month:month?'long':'short',year:'numeric'}):''
 return [fmt(val('start')),fmt(val('end'))].filter(Boolean).join(' – ')+' · Flexibility: '+label('timing')
}
function blocks(){
 return ['Selected trip: '+(val('trip')?label('trip'):'Still deciding')+'\nDestinations: '+stops.map(display).join('; ')+'\nLeaving from: '+display(origin()),
 'Travellers: '+val('travellers')+'\nPassports: '+docs.map(p=>[p.country,p.type].filter(Boolean).join(' — ')).join('; ')+'\nTiming: '+timing(),
 'Accommodation: '+val('stay')+(!$('hybrid').hidden&&val('split')?' · Hybrid split: '+val('split'):'')+'\nPreferred comfort: '+val('comfort')+'\nNotes: '+(val('notes')||'None')]
}
function update(){
 sync();dates()
 $('hybrid').hidden=!val('stay').startsWith('Hybrid')
 const link=$('tourRead') as HTMLAnchorElement
 link.href=(field('trip') as unknown as HTMLSelectElement).selectedOptions[0]?.dataset.stops?'/campaigns/'+val('trip'):'/campaigns'
 link.textContent=link.href.endsWith('/campaigns')?'Read about these tours':'Read about this trip'
 $('summary').textContent=blocks().join('\n\n')
 sessionStorage.setItem(key,JSON.stringify({step,id,origin:origin(),stops,passports:docs,values:Object.fromEntries(names.map(n=>[n,field(n).value])),consent:field('permission').checked}))
}
function show(focus=true){
 $('errors').textContent='';lastField=''
 f.querySelectorAll<HTMLElement>('[data-step]').forEach((s,i)=>s.hidden=i!==step)
 $('step').textContent='Step '+(step+1)+' of 4';document.querySelector('progress')!.value=step+1
 $('next').hidden=step===3;$('back').hidden=!step;$('send').hidden=step!==3
 $('next').textContent=step===2?'Review trip →':'Continue →'
 update()
 if(step===3){
 $('review').replaceChildren()
 blocks().forEach((text,i)=>{
 const title=document.createElement('h3'),p=document.createElement('p'),b=document.createElement('button')
 title.textContent=['Journey','Travellers, passports & timing','Comfort'][i];p.className='stats';p.textContent=text;b.type='button';b.textContent='Edit step '+(i+1);b.onclick=()=>{step=i;show()};$('review').append(title,p,b)
 })
 }
 if(focus){f.querySelector<HTMLElement>('section:not([hidden]) h1')!.focus({preventScroll:true});window.scrollTo(0,0)}
 record('step_view',{step_name:['Journey','Passports and timing','Comfort','Review'][step]})
}
function error(n,msg){
 $('errors').textContent=msg
 const input=field(n);input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby','errors');input.focus({preventScroll:true})
 input.scrollIntoView({block:'center'})
 const note=document.createElement('small');note.className='err';note.textContent=msg;input.closest('label,.combo')?.before(note)
 record('validation_error',{field_name:n,reason:'invalid_or_missing'})
 return false
}
function validate(channel){
 f.querySelectorAll('.err').forEach(e=>e.remove());$('errors').textContent=''
 if(step===0){
 if(!val('travellers')||!field('travellers').validity.valid)return error('travellers',+val('travellers')>20?'Enter up to 20 travellers.':'Enter at least 1 traveller.')
 if(!val('trip'))return error('trip','Choose a trip or select "Help me choose / customise a trip".')
 if(!origin().country)return error('leavingFrom','Select or enter your departure city/country.')
 for(let i=0;i<stops.length;i++)if(!stops[i].country)return error('destination'+i,'Choose a destination, or select "Still deciding / Help me choose".')
 }
 if(step===1){
 for(let i=0;i<docs.length;i++){
 if(!docs[i].country)return error('country'+i,'Choose the issuing country for each passport.')
 if(!docs[i].type)return error('passport'+i,'Choose a passport type for each passport.')
 }
 const m=val('timing'),a=val('start'),b=val('end')
 if(!m)return error('timing','Select a start and end date, or choose "Still deciding".')
 if(m!=='undecided'){
 if(!a||!field('start').validity.valid)return error('start',m==='month'?'Choose an approximate month and year.':'Select a start and end date, or choose "Still deciding".')
 if(!b&&m!=='month')return error('end','Select a start and end date, or choose "Still deciding".')
 if(b&&b<a)return error('end','End date must be on or after start date.')
 }}
 if(step===3){
 if(!val('fullname'))return error('fullname','Enter your name.')
 if(!/^\S+@[^@\s]+\.[^@\s]+$/.test(val('email'))||!field('email').validity.valid)return error('email','Enter a valid email address.')
 if(channel==='whatsapp'&&!/^\+?\d{7,15}$/.test(val('phone').replace(/[ ()-]/g,'')))return error('phone','Enter a valid phone/WhatsApp number for WhatsApp handoff.')
 if(!field('permission').checked)return error('permission','Please confirm consent to submit.')
 }
 return true
}
let timer
f.oninput=e=>{
 const t=e.target as HTMLInputElement
 t.removeAttribute('aria-invalid');f.querySelectorAll('.err').forEach(e=>e.remove());$('errors').textContent=''
 if(saved){id=crypto.randomUUID().slice(0,8);saved=false}
 if(t.name==='timing'){field('start').value='';field('end').value=''}
 if(t.name==='trip'){sync();route();record('tour_select',{trip_slug:val('trip')})}
 if(t.name==='stay')record('accommodation_select',{selection_type:t.value.startsWith('Hybrid')?'hybrid':'single'})
 update();clearTimeout(timer);timer=setTimeout(()=>record('draft_saved'),500)
}
f.onchange=()=>update()
f.addEventListener('focusin',e=>{const n=(e.target as HTMLInputElement).name;if(n){lastField=n;record('field_focus',{field_name:n})}})
f.addEventListener('optionsopen',e=>record('dropdown_open',{field_name:(e.target as HTMLInputElement).name}))
f.addEventListener('pointerdown',e=>{if(e.target instanceof HTMLSelectElement)record('dropdown_open',{field_name:e.target.name})})
$('back').onclick=()=>{if(step&&!busy){step--;show()}}
$('clear').onclick=()=>{if(!busy){sessionStorage.removeItem(key);location.replace('/plan')}}
$('edit').onclick=()=>($('result') as HTMLDialogElement).close()
f.onsubmit=async e=>{
 e.preventDefault();if(busy)return
 const channel=(e.submitter as HTMLButtonElement)?.value||'email'
 update();if(!validate(channel))return
 if(step<3){record('step_complete');step++;show();return}
 const text=['Top Nomads — Trip Enquiry',...blocks(),'Name: '+val('fullname'),'Email: '+val('email'),'WhatsApp/Phone: '+(val('phone')||'Not provided'),'Currency view: '+(localStorage.currency||'USD'),'Source/UTM: '+(sessionStorage.source||'Not shared'),'Draft ID: '+id,'Consent: Yes'].join('\n')
 const url=channel==='email'?'mailto:info@topnomads.club?subject=Trip%20Enquiry&body='+encodeURIComponent(text):'https://wa.me/2349124868201?text='+encodeURIComponent(text)
 busy=true;record('submit_start',{handoff:channel});$('errors').textContent='Preparing enquiry…'
 try{
 await submit('plan',{id,name:val('fullname'),email:val('email'),consent:true,stops:stops.map(display),passports:docs,origin:display(origin()),trip:val('trip'),timing:timing(),travellers:Number(val('travellers'))})
 saved=true;record('step_complete');record('submit_success',{handoff:channel});$('errors').textContent=''
 $('outcome').textContent=(channel==='email'?'Email':'WhatsApp')+' preview · Test reference saved. No booking, charge or message has been made.'
 $('result').querySelector('pre')!.textContent=decodeURIComponent(url.split(channel==='email'?'&body=':'?text=')[1])
 ;($('result') as HTMLDialogElement).showModal()
 }catch{record('submit_fail',{handoff:channel});$('errors').textContent='We couldn’t save that just now. Your draft is still safe in this browser tab. Please try again.'}
 finally{busy=false}
}
function start(){record('start');if(old.id)record('draft_restored')}
if(enabled())start()
document.addEventListener('measure',()=>{start();show(false)})
addEventListener('pagehide',()=>{if(!saved)record('abandon',{last_step:step+1,last_field:lastField})})
show(false)
