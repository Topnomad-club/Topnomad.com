const storage=sessionStorage
export const enabled=()=>localStorage.getItem('choice')==='yes'
export function track(event:string,props:Record<string,unknown>={}){
 if(!enabled())return
 const path=location.pathname.replace(/\/$/,'')||'/'
 const log=JSON.parse(storage.getItem('events')||'[]')
 log.push({event,path,time:Date.now(),...props})
 storage.setItem('events',JSON.stringify(log.slice(-240)))
}
export function start(){
 const q=new URLSearchParams(location.search)
 const utm=['source','medium','campaign','content','term'].map(k=>[k,q.get('utm_'+k)]).filter(([,v])=>v&&/^[\w.-]{1,60}$/.test(v)&&!/[0-9]{7}/.test(v))
 if(utm.length||!storage.getItem('source'))storage.setItem('source',[...utm.map(([k,v])=>'utm_'+k+'='+v),'referrer='+(document.referrer?new URL(document.referrer).hostname:'direct'),'landing='+location.pathname].join(' / '))
 track('page_view',{device:innerWidth<760?'mobile':'desktop',trip_slug:location.pathname.split('/campaigns/')[1]?.split('/')[0]})
 document.dispatchEvent(new Event('measure'))
}
export async function submit(kind:string,data:object){
 const response=await fetch('/api/test',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,data})})
 if(!response.ok)throw Error('Unable to save')
 return response.json()
}
