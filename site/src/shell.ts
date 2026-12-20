import {track,start,enabled,submit} from './analytics'
const by=(id:string)=>document.getElementById(id)
const cookies=by('cookies')!, brief=by('brief') as HTMLDialogElement, menu=by('menu') as HTMLDialogElement
cookies.hidden=!!localStorage.choice
by('settings')!.onclick=()=>{cookies.hidden=false;cookies.querySelector('button')!.focus()}
cookies.querySelectorAll('button').forEach(b=>b.onclick=()=>{
 const was=enabled()
 localStorage.choice=b.dataset.choice
 cookies.hidden=true
 if(enabled()){if(!was)start()}else{sessionStorage.removeItem('source');sessionStorage.removeItem('events')}
})
if(enabled())start()
if(menu){
 by('openMenu')!.onclick=()=>menu.showModal()
 menu.onclick=e=>{if((e.target as Element).closest('button,a'))menu.close()}
}
const currency=document.querySelector<HTMLSelectElement>('.currency')
function price(){
 if(!currency)return
 currency.value=localStorage.currency||'USD'
 document.querySelectorAll('[data-note]').forEach(e=>e.textContent='Prices shown in '+currency.value+' per person; final billing currency confirmed at quote.')
 document.querySelectorAll('[data-price]').forEach(e=>e.textContent=currency.value==='USD'?'USD price on request':currency.value+' · converted at quote')
}
price()
if(currency)currency.onchange=()=>{track('currency_switch',{from:localStorage.currency||'USD',to:currency.value});localStorage.currency=currency.value;price()}
const region=by('region') as HTMLSelectElement
if(region){
 region.value=new URLSearchParams(location.search).get('region')||''
 const filter=()=>document.querySelectorAll<HTMLElement>('[data-region]').forEach(e=>e.hidden=!!region.value&&region.value!==e.dataset.region)
 region.onchange=filter;filter()
}
document.addEventListener('click',e=>{
 const a=(e.target as Element).closest('a');if(!a)return
 const slug=a.closest<HTMLElement>('[data-slug]')?.dataset.slug
 if(slug)track('campaign_card_click',{trip_slug:slug,currency:localStorage.currency||'USD',name:a.closest('article')?.querySelector('h3')?.textContent})
 if(a.pathname==='/plan')track('cta_click',{location:a.closest('header,footer,section,article,dialog')?.tagName,trip_slug:slug||new URL(a.href).searchParams.get('trip')})
 if(a.origin!==location.origin)track('outbound_click',{channel:a.hostname||a.protocol})
})
document.querySelectorAll('#faq details').forEach((e,i)=>e.addEventListener('toggle',()=>{if(e.open)track('faq_open',{index:i})}))
let depth=0
addEventListener('scroll',()=>{const d=100*(scrollY+innerHeight)/document.documentElement.scrollHeight
 for(let i=25;i<=100;i+=25)if(i>depth&&d>=i-.1){depth=i;track('scroll_depth',{percent:i})}
},{passive:true})
if(brief){
 const f=by('newsletter') as HTMLFormElement,msg=brief.querySelector('p[role]')!
 let saved=false
 function prompt(){
  if(sessionStorage.prompted||Date.now()-Number(localStorage.briefAt||0)<2592000000)return
  if(document.hidden||!cookies.hidden||scrollY<.3*(document.documentElement.scrollHeight-innerHeight)||document.querySelector('dialog[open],details[open],input:focus,select:focus,textarea:focus,[aria-expanded=true]')||window.visualViewport&&visualViewport.height<innerHeight*.8){setTimeout(prompt,800);return}
  localStorage.briefAt=Date.now();sessionStorage.prompted='yes';brief.showModal();track('newsletter_prompt_view')
 }
 setTimeout(prompt,9500)
 brief.onclick=e=>{if(e.target===brief||(e.target as Element).closest('.x,#later'))brief.close()}
 brief.onclose=()=>{if(!saved)track('newsletter_prompt_dismiss')}
 f.onsubmit=async e=>{
  e.preventDefault();if(!f.checkValidity()){msg.textContent='Enter a valid email address.';return}
  const b=f.querySelector('button')!;b.disabled=true;track('newsletter_submit_start')
  try{await submit('newsletter',{email:f.email.value});saved=true;track('newsletter_submit_success');f.hidden=true;msg.textContent='Preview saved. A confirmation email would normally be sent. No subscription was activated.'}
  catch{msg.textContent='Something went wrong—try again or email info@topnomads.club.';track('newsletter_submit_fail')}finally{b.disabled=false}
 }
}
