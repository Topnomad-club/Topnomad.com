import Footer from "./gpt_SiteFooter";
import styles from "./gpt_InfoPage.module.css";

export default function InfoPage({ title, children }: { title: string; children: React.ReactNode }) {
  return <>
    <main className={styles.page} id="gpt-campaign-main">
      <nav><a data-home-link href="/">Top Nomads</a><a href="/academy">Academy</a><a href="/plan">Plan My Trip</a></nav>
      <article><h1>{title}</h1>{children}
        <a href="mailto:info@topnomads.club">info@topnomads.club</a>
      </article>
    </main>
    <Footer homePage={false} />
  </>;
}
