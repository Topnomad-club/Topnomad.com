import Image from "next/image";
import TransitionLink from "./gpt_TransitionLink";
import Footer from "./gpt_SiteFooter";
import Nav from "./gpt_trips/gpt_SiteNav";
import { JsonLd } from "./gpt_seo/gpt_JsonLd";
import { serviceHref, travelServices, type TravelService } from "@/data/gpt_services";
import { SITE_URL } from "@/data/gpt_indexing";
import styles from "./gpt_ServicePage.module.css";

export default function ServicePage({ service }: { service?: TravelService }) {
  const path = service ? `/services/${service.slug}` : "/services";
  const title = service?.title ?? "Travel services, arranged around you.";
  // Schema describes the same service and scope shown below. Prices are quoted,
  // and no reviews, availability, accreditations or response times are invented.
  const schema = service ? {
    "@context": "https://schema.org", "@type": "Service", name: service.title,
    description: service.description, url: SITE_URL + path,
    provider: { "@id": SITE_URL + "/#organization" },
  } : {
    "@context": "https://schema.org", "@type": "CollectionPage", name: "Top Nomads travel services",
    url: SITE_URL + path, mainEntity: { "@type": "ItemList", itemListElement: travelServices.map((item, index) => ({
      "@type": "ListItem", position: index + 1, name: item.title, url: `${SITE_URL}/services/${item.slug}`,
    })) },
  };
  const crumbs = {
    "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL + "/" },
      { "@type": "ListItem", position: 2, name: "Travel services", item: SITE_URL + "/services" },
      ...(service ? [{ "@type": "ListItem", position: 3, name: service.title, item: SITE_URL + path }] : []),
    ],
  };
  return <>
    <JsonLd data={schema} /><JsonLd data={crumbs} />
    <div className={styles.navigation}><Nav /></div>
    <main className={styles.page} id="gpt-service-main">
      <div className={styles.opening}>
        <div>
          {service && <TransitionLink className={styles.back} href="/services">All travel services</TransitionLink>}
          <h1 id="gpt-service-title" tabIndex={-1}>{title}</h1>
          <p>{service?.answer ?? "Top Nomads coordinates complete trips and individual travel services. Choose help with visas, flights, accommodation, transfers, tours or the details of a group journey. Our deepest expertise is in Africa, with travel planning available for destinations worldwide."}</p>
          <TransitionLink id="gpt-service-enquiry" className={styles.primary} href={service ? serviceHref(service) : "/plan"}>{service ? "Request this service" : "Plan My Trip"}</TransitionLink>
        </div>
        <div className={styles.photo}><Image src={service?.image ?? "/images/gpt_hero_environment.webp"} alt={service ? `Illustrative travel setting for ${service.title.toLowerCase()}` : "A coastal terrace overlooking the sea"} fill sizes="(max-width: 760px) 100vw, 45vw" preload /></div>
      </div>
      {service && <div className={styles.details}>
        <section><h2>What we can arrange</h2><ul>{service.includes.map(item => <li key={item}>{item}</li>)}</ul></section>
        <section><h2>What to share with the team</h2><p>{service.prepare}</p><p>Use the short enquiry form to share your plans. The team reviews your request before confirming availability, scope and a quote. Submitting the form does not take payment or confirm a booking.</p></section>
        <section><h2>{service.question}</h2><p>{service.response}</p>
          {service.slug === "visa-assistance" && <TransitionLink href="/campaigns/china">See China visa services and prices</TransitionLink>}
          {service.slug === "group-travel" && <TransitionLink href="/campaigns">Compare current campaign trips</TransitionLink>}
        </section>
        <section><h2>How much does it cost?</h2><p>This service is quoted for your dates, route and requirements. Current campaign trips and China visa offers publish their own prices and inclusions. Ask the team to confirm the terms that apply to your request.</p><TransitionLink href={serviceHref(service)}>Ask for a quote</TransitionLink></section>
      </div>}
      <section className={styles.collection} aria-labelledby="gpt-service-collection">
        <h2 id="gpt-service-collection">{service ? "Other ways we can help" : "Choose what you need"}</h2>
        <ul>{travelServices.filter(item => item.slug !== service?.slug).map(item => <li key={item.slug}>
          <h3><TransitionLink href={`/services/${item.slug}`}>{item.title}</TransitionLink></h3><p>{item.description}</p>
        </li>)}</ul>
      </section>
    </main>
    <Footer homePage={false} topHref="#gpt-service-main" />
  </>;
}
