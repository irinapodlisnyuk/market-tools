import React from 'react';
import styles from './SeoArticle.module.scss';

export interface SeoSection {
  heading: string;
  text: string;
}

interface SeoArticleProps {
  mainTitle: string;
  sections: SeoSection[];
}

export const SeoArticle: React.FC<SeoArticleProps> = ({ mainTitle, sections }) => (
  <article className={styles.article}>
    <h2 className={styles.mainTitle}>{mainTitle}</h2>
    <div className={styles.sectionsGrid}>
      {sections.map((sec, idx) => (
        <section key={idx} className={styles.section}>
          <h3 className={styles.heading}>{sec.heading}</h3>
          <p className={styles.text}>{sec.text}</p>
        </section>
      ))}
    </div>
  </article>
);