import Link from "next/link";
import { notFound } from "next/navigation";
import { FieldGuide, MarginNote, pageMetadata } from "@/components/editorial/FieldGuide";
import { archiveCases } from "@/lib/archive-cases";
import { siteOrigin } from "@/lib/site";
import styles from "@/components/editorial/field-guide.module.css";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return archiveCases.map(({ slug }) => ({ slug }));
}

function findCase(slug: string) {
  return archiveCases.find(item => item.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const item = findCase((await params).slug);
  return pageMetadata(item.name + " case file", item.summary, "/startup-graveyard/" + item.slug);
}

export default async function CasePage({ params }: Props) {
  const item = findCase((await params).slug);
  const url = `${siteOrigin}/startup-graveyard/${item.slug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: item.name + " case file",
        description: item.summary,
        articleSection: item.outcome,
        mainEntityOfPage: url,
        author: { "@type": "Organization", name: "Playground", url: siteOrigin },
        citation: item.sources.map(source => source.url),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Playground", item: siteOrigin },
          { "@type": "ListItem", position: 2, name: "Startup Graveyard", item: siteOrigin + "/startup-graveyard" },
          { "@type": "ListItem", position: 3, name: item.name, item: url },
        ],
      },
    ],
  };
  return <FieldGuide section={item.name} back={{href:"/startup-graveyard",label:"Startup Graveyard"}} title={item.name} intro={item.summary}
    aside={<MarginNote label={item.outcome}><p>{item.date}<br/>{item.field}</p></MarginNote>}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
    <article className={styles.body}>
      <section><h2>What happened</h2><p>{item.context}</p></section>
      <section><h2>Our interpretation</h2><p>{item.interpretation}</p></section>
      <section><h2>A question to take into an interview</h2><p>{item.question}</p></section>
      <section><h2>Primary sources</h2><ul>{item.sources.map(source => <li key={source.url}>{source.publisher} · <a href={source.url}>{source.title}</a></li>)}</ul></section>
      <section><h2>Suggest a correction</h2><p>Send the date, description or source that needs an update. <Link href={`/contact?topic=correction&case=${item.slug}`}>Contact the archive editors</Link>.</p></section>
    </article>
  </FieldGuide>;
}
