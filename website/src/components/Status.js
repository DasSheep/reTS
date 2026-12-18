import React from 'react';
import status from '@site/src/data/status.json';
import styles from './Status.module.css';

const STATE_LABEL = { done: 'Done', open: 'To do', partial: 'Partly done' };

function Bar({ value }) {
  return (
    <div className={styles.bar} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={styles.fill} style={{ width: `${value}%` }} />
    </div>
  );
}

export function Headline() {
  return (
    <div className={styles.headline}>
      <div>
        <div className={styles.big}>{status.tsfs.percent}%</div>
        <div className={styles.caption}>of the Tiberian Sun and Firestorm engine ported</div>
      </div>
      <div>
        <div className={styles.big}>{status.framesMatched.toLocaleString('en-US')}</div>
        <div className={styles.caption}>game frames checked identical to the original</div>
      </div>
      <div>
        <div className={styles.big}>
          {status.milestones.filter((m) => m.state === 'done').length} / {status.milestones.length}
        </div>
        <div className={styles.caption}>milestones done</div>
      </div>
    </div>
  );
}

export function Milestones() {
  // An open milestone with a note was done and is being checked again; any
  // other open milestone is being worked on.
  return (
    <ol className={styles.milestones}>
      {status.milestones.map((m) => {
        const state = m.state === 'done' ? 'done' : 'current';
        return (
          <li key={m.id} className={styles[state]}>
            <div className={styles.mhead}>
              <span className={styles.mid}>{m.id}</span>
              <strong>{m.title}</strong>
              <span className={styles.badge}>
                {state === 'done' ? 'Done' : m.note ? 'Rechecking' : 'In progress'}
              </span>
            </div>
            <p>{m.blurb}</p>
            {m.note && <p className={styles.small}>{m.note}</p>}
            {m.parts && (
              <ul className={styles.parts}>
                {m.parts.map((p) => (
                  <li key={p.id} className={styles[`s_${p.state}`]}>
                    {p.title}: {STATE_LABEL[p.state]}
                  </li>
                ))}
              </ul>
            )}
            {m.percent !== null && m.percent < 100 && m.state !== 'done' && (
              <div className={styles.mbar}>
                <Bar value={m.percent} /> <span>{m.percent}% of its engine code ported</span>
              </div>
            )}
            {m.retailChecks.total > 0 && (
              <p className={styles.small}>
                {m.retailChecks.exact} of {m.retailChecks.total} comparisons with the original game match exactly.
              </p>
            )}
            {m.waitingOn && m.waitingOn.map((w) => (
              <p key={w} className={styles.small}>Waiting on: {w}</p>
            ))}
          </li>
        );
      })}
    </ol>
  );
}

export function CurrentWork() {
  return (
    <table className={styles.items}>
      <tbody>
        {status.m4Items.map((i) => (
          <tr key={i.item}>
            <td>{i.item}</td>
            <td className={styles[`s_${i.state}`]}>{STATE_LABEL[i.state]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function AsOf() {
  return <>{status.asOf}</>;
}
