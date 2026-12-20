const codes='AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ')
const names=new Intl.DisplayNames('en',{type:'region'})
export const countries=codes.map(code=>({country:names.of(code)!,code,city:''})).sort((a,b)=>a.country.localeCompare(b.country,'en'))
const cities='NG Abuja,Lagos,Port Harcourt,Kano,Ibadan,Enugu,Benin City,Calabar,Uyo,Asaba,Owerri|BJ Cotonou|GH Accra,Kumasi|KE Nairobi,Mombasa|ZA Johannesburg,Cape Town,Durban|GB London,Manchester,Birmingham|US New York,Atlanta,Chicago,Washington,Los Angeles,Houston,Miami,Dallas,San Francisco|CA Toronto,Vancouver,Montreal,Calgary|AE Dubai,Abu Dhabi|QA Doha|FR Paris|DE Frankfurt,Berlin|NL Amsterdam|CN Beijing,Shanghai,Guangzhou,Shenzhen,Liaocheng,Jinan|TH Bangkok,Phuket|VN Hanoi,Ho Chi Minh City|KH Phnom Penh,Siem Reap|MY Kuala Lumpur|SG Singapore|TZ Zanzibar,Stone Town,Dar es Salaam|EG Cairo,Giza|MA Marrakech,Casablanca,Fez|MX Cancún,Cabo San Lucas|TR Istanbul,Ankara|IN Delhi,Mumbai|JP Tokyo|AU Sydney,Melbourne|ES Madrid,Barcelona|IT Rome,Milan|RW Kigali|ET Addis Ababa,Lalibela|SN Dakar|UG Kampala|PT Lisbon|SA Riyadh,Jeddah|IE Dublin|ID Jakarta|CH Zurich|BR São Paulo|CI Abidjan'.split('|').flatMap(s=>s.slice(3).split(',').map(city=>({...countries.find(c=>c.code===s.slice(0,2))!,city})))
export const undecided='Still deciding / Help me choose'
const places=[...countries,...cities].sort((a,b)=>(a.city||a.country).localeCompare(b.city||b.country,'en'))
export type Place={country:string,city?:string}
export const display=(p:Place)=>[p.city,p.country].filter(Boolean).join(', ')
const normalize=(v:string)=>v.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
export function combo(host:HTMLElement,label:string,name:string,initial:Place,passport=false,allowUnknown=false){
 const priority=['NG','BJ','ET','GH','KE','ZA','TZ','EG','MA','RW','CN']
 const ordered=name.startsWith('destination')?[...priority.map(code=>countries.find(p=>p.code===code)!),...countries.filter(p=>!priority.includes(p.code)),...places.filter(p=>p.city)]:places
 const items=passport?countries:allowUnknown?[...[undecided,'Worldwide bespoke request (reviewed case by case)'].map(country=>({country,code:'',city:''})),...ordered]:ordered
 const caption=document.createElement('label'), input=document.createElement('input'),list=document.createElement('div')
 const id='list-'+name
 caption.htmlFor=name;caption.textContent=label
 input.id=input.name=name;input.autocomplete='off';input.required=true;input.placeholder=passport?'Search countries':'City or country'
 input.role='combobox';input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-controls',id)
 list.id=id;list.role='listbox';list.setAttribute('aria-label',label);list.className='options';list.hidden=true
 host.append(caption,input,list)
 let results=items,active=-1
 const find=()=>items.find(p=>display(p)===input.value)
 input.value=display(initial)
 function close(){list.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');active=-1}
 close()
 function choose(i:number){input.value=display(results[i]);close();input.dispatchEvent(new Event('input',{bubbles:true}));close()}
 function open(filter=false){
 const query=!filter&&find()?'':normalize(input.value)
 results=items.filter(p=>normalize(display(p)+' '+p.code+(p.code==='US'?' USA America':p.code==='GB'?' UK':p.code==='AE'?' UAE':'')).includes(query))
 const rank=(p:typeof items[number])=>p.code.toLowerCase()===query||normalize(display(p))===query?2:normalize(display(p)).startsWith(query)?1:0
 if(query)results.sort((a,b)=>rank(b)-rank(a))
 active=-1;input.removeAttribute('aria-activedescendant')
 list.replaceChildren(...results.map((p,i)=>{
 const o=document.createElement('div');o.id=id+'-'+i;o.role='option';o.textContent=display(p)+(p.code?' · '+p.code:'')
 if(!query&&name.startsWith('destination')&&['NG','CN','AF'].includes(p.code)&&!p.city){const title=document.createElement('strong');title.textContent=p.code==='NG'?'Africa specialists':p.code==='CN'?'China & Asia specialists':'Other destinations · worldwide review';o.prepend(title)}
 o.onmousedown=e=>e.preventDefault();o.onclick=()=>choose(i);return o
 }))
 if(!results.length)list.textContent='No match. Try the country name.'
 if(list.hidden)input.dispatchEvent(new CustomEvent('optionsopen',{bubbles:true,detail:items.length}))
 list.hidden=false;list.scrollTop=0;input.setAttribute('aria-expanded','true')
 if(input.getBoundingClientRect().bottom+155>(visualViewport?.height||innerHeight))input.scrollIntoView({block:'center',behavior:'instant'})
 }
 input.onfocus=()=>{input.select();open()};input.onclick=()=>{if(list.hidden)open()}
 input.oninput=e=>{if(e.isTrusted)open(true)}
 input.onblur=()=>{setTimeout(()=>{if(document.activeElement!==input)close()},140)}
 input.onkeydown=e=>{
 if(e.key==='Escape'){close();return}
 if(e.key==='Enter'&&!list.hidden){e.preventDefault();if(results.length)choose(Math.max(active,0));return}
 if(!['ArrowDown','ArrowUp'].includes(e.key))return
 e.preventDefault();if(list.hidden)open();if(!results.length)return
 list.children[active]?.setAttribute('aria-selected','false')
 active=Math.min(results.length-1,Math.max(0,active+(e.key==='ArrowDown'?1:-1)))
 const o=list.children[active] as HTMLElement;o.setAttribute('aria-selected','true');input.setAttribute('aria-activedescendant',o.id)
 list.scrollTop=o.offsetTop-list.clientHeight/2
 }
 return ()=>{const p=find();return {country:p?.country||'',...p?.city?{city:p.city}:{}}}
}


