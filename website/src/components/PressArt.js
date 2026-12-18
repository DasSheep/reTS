import React from 'react';
import styles from './PressArt.module.css';

// Official Westwood Studios press art, placed beside the text it belongs to. Every piece carries
// the same credit; the files and their sources are listed in static/img/press/tiberian-sun/SOURCES.md.
export const PRESS_CREDIT = 'Official Westwood Studios press art. © Electronic Arts Inc.';

export default function PressArt({ items, width = '12rem', align = 'right' }) {
  return (
    <figure className={`${styles.art} ${align === 'right' ? styles.right : styles.block}`} style={{ '--art-width': width }}>
      <div className={styles.images}>
        {items.map(({ file, alt }) => (
          <img key={file} src={`/img/press/tiberian-sun/${file}`} alt={alt} loading="lazy" />
        ))}
      </div>
      <figcaption>{PRESS_CREDIT}</figcaption>
    </figure>
  );
}
