import React from 'react';
import styles from './PressArt.module.css';

// Official Westwood Studios press art, placed beside the text it belongs to. Every piece carries
// the same credit. `file` is relative to static/img/press/; each folder's SOURCES.md lists the sources.
export const PRESS_CREDIT = 'Official Westwood Studios press art. © Electronic Arts Inc.';

// Stacked items (one above the other) instead of side by side, for wide logos.


export default function PressArt({ items, width = '12rem', align = 'right', stack = false }) {
  return (
    <figure className={`${styles.art} ${align === 'right' ? styles.right : styles.block}`} style={{ '--art-width': width }}>
      <div className={`${styles.images} ${stack ? styles.stack : ''}`}>
        {items.map(({ file, alt }) => (
          <img key={file} src={`/img/press/${file}`} alt={alt} loading="lazy" />
        ))}
      </div>
      <figcaption>{PRESS_CREDIT}</figcaption>
    </figure>
  );
}
