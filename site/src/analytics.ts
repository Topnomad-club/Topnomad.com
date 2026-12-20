import {onLCP,onINP,onCLS} from 'web-vitals'
const w=window as any
const ga=import.meta.env.PUBLIC_GA_ID||'G-K6QYQFCCK5'
const clarity=import.meta.env.PUBLIC_CLARITY_ID||'zvub7qytor'
const path=location.pathname, plan=!!document.querySelector('#plan')
const banner=document.getElementById('consent')!
const choice='tn:measurement',first='tn:first',last='tn:last'
let enabled=false,step=1,completed=0,lastField='',handed=false,ended=false,start=0,elapsed=0
let currency=document.querySelector<HTMLSelectElement>('.currency')?.value
function read(k:string){try{return localStorage.getItem(k)||''}catch{return ''}}
function write(k:string,v:string){try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch{}}
const clean=(s:string|null)=>s&&!/@|\d{7}|https?:/i.test(s)?s.slice(0,80):''
function attribution(){
 const q=new URLSearchParams(location.search),ref=document.referrer?new URL(document.referrer):null
 const external=ref&&ref.origin!==location.origin&&!/(^|\.)topnomads\.(com|club)$/.test(ref.hostname)
 const utm=Object.fromEntries(['source','medium','campaign','content','term'].map(k=>['utm_'+k,clean(q.get('utm_'+k))]))
 const source=utm.utm_source||(external?ref.hostname:'direct')
 const medium=utm.utm_medium||(q.has('gclid')?'paid':/google|bing|duckduckgo/.test(source)?'organic':/instagram|facebook|linkedin|tiktok|whatsapp/.test(source)?'social':external?'referral':'none')
 const touch=JSON.stringify({...utm,source,medium,landing:path,referrer:external?ref.hostname:'',query:external&&medium==='organic'?clean(ref.searchParams.get('q')):''})
 if(!read(first))write(first,touch)
 let fresh=false;try{fresh=!sessionStorage.getItem('tn:visit');sessionStorage.setItem('tn:visit','1')}catch{}
 if(external||Object.values(utm).some(Boolean)||!read(last)||fresh)write(last,touch)
}
export function sourceLine(){
 if(!enabled)return ''
 const line=(k:string)=>Object.entries(JSON.parse(read(k)||'{}')).filter(([,v])=>v).map(([k,v])=>k+'='+v).join(' ')
 return 'First touch: '+line(first)+'\nLast touch: '+line(last)
}
function trip(){return document.querySelector<HTMLSelectElement>('[name=trip]')?.value||path.split('/campaigns/')[1]||''}
export function track(name:string,params:Record<string,unknown>={}){
 if(!enabled)return
 if(name==='plan_step_complete')completed=Number(params.step_number)
 if(name==='plan_submit_success'){handed=true;completed=4}
 w.gtag?.('event',name,{page_path:path,trip_slug:trip(),...(plan?{step_number:step}:{}),...params})
 w.clarity?.('event',name)
}
function view(){track('plan_step_view',{step_name:['Journey','Experience','Contact','Review'][step-1]})}
function script(src:string){const s=document.createElement('script');s.async=true;s.src=src;document.head.append(s)}
function begin(){
 if(enabled)return
 enabled=true;attribution();start=performance.now()
 if(/^G-[A-Z0-9]+$/.test(ga)){
 w.dataLayer=w.dataLayer||[];w.gtag=function(){w.dataLayer.push(arguments)}
 w.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
 w.gtag('js',new Date())
 const touch=JSON.parse(read(last)||'{}')
 w.gtag('config',ga,{send_page_view:false,allow_google_signals:false,page_location:location.origin+path,page_referrer:document.referrer?new URL(document.referrer).origin:'',campaign_source:touch.source,campaign_medium:touch.medium,campaign_name:touch.utm_campaign,campaign_term:touch.utm_term,campaign_content:touch.utm_content})
 script('https://www.googletagmanager.com/gtag/js?id='+ga)
 }
 if(/^[a-z0-9]+$/i.test(clarity||'')){
 w.clarity=function(){(w.clarity.q=w.clarity.q||[]).push(arguments)}
 w.clarity('consentv2',{analytics_Storage:'granted',ad_Storage:'denied'})
 script('https://www.clarity.ms/tag/'+clarity)
 }
 track('page_view')
 if(plan){track('plan_start');if(document.querySelector('.progress [aria-current=step]'))view();if(restored)track('plan_draft_restored')}
 for(const metric of [onLCP,onINP,onCLS])metric(m=>track('web_vital',{metric_name:m.name,metric_value:m.value,rating:m.rating}))
 document.dispatchEvent(new Event('consentchange'))
}
let restored=false
document.addEventListener('planview',e=>{step=(e as CustomEvent).detail;if(restored)completed=Math.max(completed,step-1);lastField='';view()})
document.addEventListener('restored',()=>{restored=true})
banner.hidden=!!read(choice)
document.getElementById('privacySettings')!.onclick=()=>{banner.hidden=false;banner.querySelector('button')!.focus()}
banner.onclick=e=>{
 const val=(e.target as HTMLElement).dataset.choice
 if(!val)return
 write(choice,val);banner.hidden=true
 if(val==='yes')begin()
 else if(enabled){
 enabled=false;w.clarity?.('consentv2',{analytics_Storage:'denied',ad_Storage:'denied'})
 w.gtag?.('consent','update',{analytics_storage:'denied'})
 write(first,'');write(last,'')
 for(const cookie of document.cookie.split(';')){const k=cookie.split('=')[0].trim()
 if(/^(_ga|_clck|_clsk)/.test(k))for(const domain of ['',location.hostname,location.hostname.replace(/^www\./,'')])document.cookie=k+'=; Max-Age=0; path=/'+(domain?'; domain='+domain:'')}
 location.reload()
 }
}
if(read(choice)==='yes')begin()
const depths=new Set<number>()
addEventListener('scroll',()=>{
 if(!enabled)return
 for(const n of [25,50,75,90])if(!depths.has(n)&&(scrollY+innerHeight)*100>=document.documentElement.scrollHeight*n){depths.add(n);track('scroll_depth',{percent:n})}
},{passive:true})
function pause(){if(enabled&&start){elapsed+=performance.now()-start;start=0}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(enabled)start=performance.now()})
addEventListener('pageshow',e=>{if(e.persisted){ended=false;if(enabled)start=performance.now()}})
addEventListener('pagehide',()=>{
 if(ended||!enabled)return
 ended=true;pause();track('time_on_page',{seconds:Math.round(elapsed/1000)})
 if(elapsed>=10000)track('engaged_visit')
 if(plan){const p={last_step:step,last_completed_step:completed,last_field:lastField};track('plan_exit',p);if(!handed)track('plan_abandon',p)}
})
document.addEventListener('focusin',e=>{
 const el=e.target as HTMLInputElement
 if(el.closest('#plan')&&el.name){lastField=el.name;track('plan_field_focus',{field_name:lastField})}
})
document.addEventListener('optionsopen',e=>track('plan_dropdown_open',{field_name:(e.target as HTMLInputElement).name,options_count:(e as CustomEvent).detail}))
function dropdown(e:Event){
 const el=e.target as HTMLSelectElement
 if(el.matches('#plan select'))track('plan_dropdown_open',{field_name:el.name,options_count:el.options.length})
}
document.addEventListener('pointerdown',dropdown)
document.addEventListener('keydown',e=>{if(['Enter',' ','ArrowDown'].includes(e.key))dropdown(e)})
document.addEventListener('focusout',e=>{
 const el=e.target as HTMLInputElement
 if(el.closest('#plan')&&el.name&&el.value&&el.validity.valid&&(!el.matches('[type=checkbox]')||el.checked))track('plan_field_complete',{field_name:el.name})
})
document.addEventListener('change',e=>{
 const el=e.target as HTMLSelectElement
 if(el.matches('.currency')){track('currency_switch',{from:currency,to:el.value});currency=el.value}
 if(el.name==='trip')track('plan_tour_select',{tour_name:el.selectedOptions[0].text,destination:el.selectedOptions[0].dataset.place||''})
 if(['stay','splitDetails'].includes(el.name))track('plan_accommodation_select',{selection_type:document.querySelector<HTMLSelectElement>('[name=stay]')!.value==='mix'?'hybrid':'single',details_filled:!!document.querySelector<HTMLInputElement>('[name=splitDetails]')!.value.trim()})
 if(el.id==='region')track('campaign_filter',{region:el.value||'all'})
 if(el.id==='sort')track('campaign_sort',{sort:el.value})
})
document.addEventListener('click',e=>{
 const a=(e.target as Element).closest('a')
 if(!a)return
 const card=a.closest<HTMLElement>('[data-trip]')
 if(card)track('campaign_card_click',{trip_slug:card.dataset.trip,trip_name:card.dataset.name,currency})
 if(a.pathname==='/plan')track('cta_click',{cta_name:a.textContent?.trim().slice(0,60),location:a.closest('header,footer,section,dialog')?.tagName,trip_slug:new URL(a.href).searchParams.get('trip')||''})
 if(a.origin!==location.origin)track('outbound_click',{channel:a.protocol==='mailto:'?'email':a.protocol==='tel:'?'phone':a.hostname==='wa.me'?'whatsapp':a.hostname})
})
document.querySelectorAll('#faq details').forEach(d=>d.addEventListener('toggle',()=>{if(d.hasAttribute('open'))track('faq_open',{question:d.querySelector('summary')?.textContent})}))
addEventListener('error',e=>track('site_error',{kind:e instanceof ErrorEvent?'javascript':'resource'}),true)
const originalError=console.error
console.error=(...args)=>{originalError.apply(console,args);track('site_error',{kind:'console'})}
addEventListener('unhandledrejection',()=>track('site_error',{kind:'promise'}))



