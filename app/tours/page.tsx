import Image from "next/image";
import SiteNav from "@/components/gpt_trips/gpt_SiteNav";
import SiteFooter from "@/components/gpt_SiteFooter";
import TransitionLink from "@/components/gpt_TransitionLink";
import { pageMetadata } from "@/data/gpt_seo";
import styles from "./tours.module.css";

const destinations = [
 {region:"Africa", name:"Nigeria", timing:"January–February, daytime tours", img:"30604270", alt:"Colourful crafts at an art market in Abuja, Nigeria", tours:[["abuja","Abuja","Abuja Heritage & Art Trail"],["lagos","Lagos","Lagos Arts, Food & Coastal Culture"]]},
 {region:"Africa", name:"Ghana", timing:"January–February", img:"36773397", alt:"Traditional Kente weaving in Accra, Ghana", tours:[["accra","Accra","Accra Arts & Heritage Trail"],["cape-coast","Cape Coast","Cape Coast Heritage & Reflection"]]},
 {region:"Africa", name:"Kenya", timing:"Late June / July, weather permitting", img:"27720737", alt:"Maasai men in traditional attire in Kenya", tours:[["nairobi","Nairobi","Nairobi Culture & Craft Trail"],["mombasa","Mombasa","Mombasa Swahili Heritage & Spice Walk"]]},
 {region:"Africa", name:"Tanzania", timing:"Late June onward, weather permitting", img:"29972526", alt:"Mango vendor at a Zanzibar street market", tours:[["arusha","Arusha","Arusha Artisans & Cultural Discovery"],["zanzibar-city","Zanzibar City","Stone Town Stories & Spice Trail"]]},
 {region:"Africa", name:"Morocco", timing:"Spring and autumn", img:"32422996", alt:"Artisan creating pottery in Marrakech, Morocco", tours:[["marrakech","Marrakech","Marrakech Medina & Artisan Trail"],["essaouira","Essaouira","Essaouira Coastal Heritage Walk"]]},
 {region:"Asia", name:"China", timing:"Dates confirmed when you enquire", img:"37395705", alt:"Women in traditional Hanfu at an ancient gate in China", tours:[["guangzhou","Guangzhou","Guangzhou Pearl River & Cultural Discovery"],["shanghai","Shanghai","Shanghai Bund & Heritage Trail"],["beijing","Beijing","Beijing Imperial Heritage & Great Wall"]]},
];
// Out of search results until local operators are confirmed for every city.
export const metadata = pageMetadata("/tours", "African & Asian Tours | Top Nomads", "Half-day and full-day cultural experiences, arranged with local guides.", { src:"/images/stock/pexels-30227330.webp", alt:"The Lekki–Ikoyi Link Bridge in Lagos, Nigeria.", width:1600, height:900 }, false);
export default function ToursPage(){
 return <><main className={styles.page} id="tours-main">
 <div className={styles.nav}><SiteNav/></div>
 <section className={styles.intro}>
  <p className={styles.kicker}>The Local Advantage</p>
  <h1>Explore African &amp; Asian Tours</h1>
  <p>Discover a city through the people who know it best. Choose a curated experience, tell us what interests you, and let us shape the details around your day.</p>
  <div className={styles.actions}><a className={styles.primary} href="#africa">Explore Africa</a><a className={styles.secondary} href="#asia">Explore Asia</a></div>
  <p className={styles.meta}>Half-day or full-day excursions, arranged around the destination. Availability and details are confirmed before booking.</p>
 </section>
 {["Africa","Asia"].map(region=><section key={region} id={region.toLowerCase()} className={styles.catalogue}>
  <div className={styles.heading}><h2>{region==="Africa"?"African tours":"Asian tours"}</h2><p>Choose a city and experience.</p></div>
  <div className={styles.grid}>{destinations.filter(x=>x.region===region).map(country=><article key={country.name} className={styles.card}>
   <div className={styles.photo}><Image src={"/images/stock/pexels-"+country.img+".webp"} alt={country.alt} fill sizes="(max-width: 680px) 92vw, (max-width: 1000px) 46vw, 33vw"/></div>
   <div className={styles.contents}><h3>{country.name}</h3><p className={styles.meta}>{country.timing}</p>
   <ul className={styles.tours}>{country.tours.map(([id,city,title])=><li key={id}><TransitionLink id={"gpt-tour-"+id} className={styles.tour} href={"/plan?type=tour&tour="+id}><span><small>{city}</small><strong>{title}</strong></span><span aria-hidden="true" className={styles.chevron}>›</span></TransitionLink></li>)}</ul></div>
  </article>)}</div>
 </section>)}
 <section className={styles.closing}><h2>Make it your own.</h2><p>Have another city in mind, a smaller group or a particular cultural experience? We can create a bespoke tour.</p><TransitionLink className={styles.primary} id="gpt-custom-tour" href="/plan?type=tour">Create a custom tour</TransitionLink></section>
 <p className={styles.disclaimer}>These experiences are arranged on request. We confirm the local guide, dates, access and price with you before anything is booked.</p>
 </main><SiteFooter homePage={false} topHref="#tours-main"/></>;
}
