import { Link } from 'react-router-dom';
import SEOHead from '../../components/SEOHead';

const PAGE_COPY = {
  about: {
    kicker: 'About Daymark',
    title: 'Independent reporting rooted in Africa, built for a global audience.',
    metaTitle: 'About Daymark | Daymark',
    description:
      'Learn about Daymark’s editorial mission, Nairobi roots, and network of correspondents covering Africa and global affairs.',
    sections: [
      {
        heading: 'Our Mission',
        body: 'Daymark is an independent digital newsroom founded to cover Africa’s economies, governance, technology, climate transition, and culture with rigor and global context—without sensationalism.',
      },
      {
        heading: 'Editorial Independence',
        body: 'Our reporting decisions are made solely by our editorial desk. Sponsored content or commercial partnerships, where applicable, are always clearly labeled and separated from news coverage.',
      },
    ],
  },
  'editorial-policy': {
    kicker: 'Standards & Accountability',
    title: 'Editorial Standards & Corrections Policy',
    metaTitle: 'Editorial Standards & Corrections | Daymark',
    description:
      'Read Daymark’s verification standards, sourcing guidelines, and transparent corrections policy.',
    sections: [
      {
        heading: 'Verification & Sourcing',
        body: 'Every published report is reviewed for factual accuracy, named primary sourcing wherever safe and possible, and fair right-of-reply for subjects of critical reporting.',
      },
      {
        heading: 'Corrections',
        body: 'When we make an error, we correct the record promptly and append a clear correction note detailing what changed and when.',
      },
    ],
  },
  contact: {
    kicker: 'Get in Touch',
    title: 'Contact the Daymark Newsroom',
    metaTitle: 'Contact Daymark | Daymark',
    description:
      'Reach Daymark’s editorial desk for news tips, corrections, syndication, and reader inquiries.',
    sections: [
      {
        heading: 'Editorial & Corrections Desk',
        body: 'For story pitches, factual corrections, or press inquiries, please reach out to our Nairobi headquarters or regional correspondents through our editorial channels.',
      },
      {
        heading: 'Bureaus',
        body: 'Headquartered in Nairobi, Kenya, with reporting coverage across East, West, and Southern Africa as well as London and New York.',
      },
    ],
  },
};

export default function EditorialInfoPage({ pageKey = 'about' }) {
  const copy = PAGE_COPY[pageKey] || PAGE_COPY.about;
  const origin = window.location.origin;
  const url = `${origin}/${pageKey}`;

  return (
    <>
      <SEOHead
        title={copy.metaTitle}
        description={copy.description}
        url={url}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: copy.metaTitle,
          description: copy.description,
          url,
        }}
      />
      <article className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        <header className="pb-6 border-b border-gray-200">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-savanna)]">
            {copy.kicker}
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-[var(--color-ink)]">
            {copy.title}
          </h1>
          <p className="mt-3 text-base text-gray-600 leading-relaxed">{copy.description}</p>
        </header>

        <div className="space-y-6">
          {copy.sections.map((section) => (
            <section key={section.heading} className="space-y-2">
              <h2 className="font-serif text-xl font-semibold text-[var(--color-ink)]">
                {section.heading}
              </h2>
              <p className="text-gray-700 leading-relaxed">{section.body}</p>
            </section>
          ))}
        </div>

        <footer className="pt-6 border-t border-gray-200 flex flex-wrap gap-6 text-sm text-[var(--color-savanna)]">
          <Link to="/about" className="hover:underline">About Daymark</Link>
          <Link to="/editorial-policy" className="hover:underline">Editorial Standards</Link>
          <Link to="/contact" className="hover:underline">Contact</Link>
          <a href="/rss.xml" className="hover:underline">RSS Feed</a>
        </footer>
      </article>
    </>
  );
}
