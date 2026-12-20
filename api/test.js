const {createHash,randomUUID}=require('node:crypto')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const limits=new Map()
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 const reply=(code,data={})=>res.status(code).json(data)
 if(process.env.VERCEL_ENV==='production'||req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return reply(403)
 if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return reply(403)
 const ip=req.headers['x-real-ip']||req.socket.remoteAddress
 const now=Date.now()
 for(const [k,v] of limits)if(v.until<now)limits.delete(k)
 const count=limits.get(ip)||{n:0,until:now+60000}
 limits.set(ip,count)
 if(++count.n>18)return reply(429)
 const {kind,data:d}=req.body||{}
 const valid=s=>typeof s==='string'&&s.trim().length>0&&s.length<=140
 if(!['club','plan','newsletter'].includes(kind)||!d||JSON.stringify(d).length>12000||!valid(d.email)||!/^\S+@[^@\s]+\.[^@\s]+$/.test(d.email))return reply(422)
 if(kind!=='newsletter'&&!valid(d.name))return reply(422)
 if(kind==='club'&&(!['repeat','stays','property','mixed'].includes(d.interest)||typeof d.note!=='string'||d.note.length>500))return reply(422)
 if(kind==='plan'&&(!valid(d.id)||!d.consent||!Number.isInteger(d.travellers)||d.travellers<1||d.travellers>20||!valid(d.origin)||!valid(d.trip)||!valid(d.timing)||!Array.isArray(d.stops)||!d.stops.length||d.stops.length>3||!d.stops.every(valid)||!Array.isArray(d.passports)||!d.passports.length||d.passports.length>4||!d.passports.every(p=>valid(p?.country)&&valid(p?.type))))return reply(422)
 const hash=createHash('sha256').update(kind+'|'+(kind==='plan'?d.id:d.email.trim().toLowerCase())).digest('hex')
 const file=path.join(os.tmpdir(),'tn-preview-'+hash+'.json')
 const row={id:randomUUID().slice(0,12),kind,at:now,status:'New',owner:'Test queue',notification:'simulated'}
 try{fs.writeFileSync(file,JSON.stringify(row),{flag:'wx',mode:0o600})}
 catch(err){if(err.code!=='EEXIST')return reply(503);return reply(200,{...JSON.parse(fs.readFileSync(file,'utf8')),duplicate:true})}
 return reply(201,row)
}
