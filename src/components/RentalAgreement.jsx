import { PageHero } from './CatalogPages.jsx'
import { SiteFooter } from './StorySections.jsx'
import { sections } from '../rentalAgreement.js'

export default function RentalAgreement() {
  return <>
    <PageHero eyebrow="DRAFT FOR REVIEW" title="Customer Event Services & Rental Agreement"
      intro="Please review our event rental policies, booking conditions and customer responsibilities."
      action="Read the draft" quoteHref="/contact#enquiry"/>
    <main className="info-page legal-page agreement" id="catalogue">
      <p><strong>Draft</strong> · Updated <time dateTime="2026-12-19">19 December 2026</time></p>
      <p>This draft has no effective date. The registered business details and several policies are awaiting confirmation and legal review. Browsing, reading this page or submitting an enquiry does not reserve items or sign a contract.</p>
      <p>Registered legal name of EVENTS BY SOMIA · Pending business confirmation</p>
      <p>General enquiries · <a href="mailto:contact@eventsbysomia.com">contact@eventsbysomia.com</a></p>
      <a className="button button-wine" href="/events-by-somia-rental-agreement-draft-v2.pdf" download aria-describedby="download-note">Download Rental Agreement (PDF)</a>
      <p id="download-note">Draft v2 with unfilled terms. For review only.</p>
      <details>
        <summary>Browse all sections</summary>
        <ol>{sections.map(({ title }, i) => <li key={title}><a href={`#section-${i+1}`}>{title}</a></li>)}</ol>
      </details>
      {sections.map(({ title, blocks }, i) => <section className="legal-section" key={title} aria-labelledby={`section-${i+1}`}>
        <h2 id={`section-${i+1}`} tabIndex={-1}>{i+1}. {title}</h2>
        {blocks.map((block, index) => Array.isArray(block)
          ? <ul key={index}>{block.map(item => <li key={item}>{item}</li>)}</ul>
          : <p key={index}>{block}</p>)}
        {title === 'Photography and Privacy' && <p>Read our <a href="/privacy-policy">Privacy Policy</a>.</p>}
      </section>)}
    </main>
    <SiteFooter/>
  </>
}
