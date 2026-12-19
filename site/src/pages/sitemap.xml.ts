import {trips,stories} from '../data/travel'
import {travelServices} from '../data/services'
export function GET(){
 const routes=['','plan','blog','campaigns','services','privacy','refund','terms','academy',...trips.map(t=>'campaigns/'+t.slug),...stories.map(s=>'blog/'+s[0]),...travelServices.map(s=>'services/'+s.slug)]
 return new Response('<?xml version="1.0" encoding="utf-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(path=>'<url><loc>https://www.topnomads.com/'+path+'</loc></url>').join('')+'</urlset>',{headers:{'Content-Type':'application/xml'}})
}
