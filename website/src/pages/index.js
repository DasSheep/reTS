import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { Headline, AsOf } from '@site/src/components/Status';
import styles from './index.module.css';

const SHOTS = [
  ['tiberian-sun-grand-canyon-disruptor-assault', 'Tiberian Sun, Grand Canyon: Disruptors, Hover MLRS and jump jet infantry break into a Nod base.'],
  ['firestorm-tiberium-forest-base-under-fire', 'Firestorm, Tiberium Forest: deployed Juggernauts shell a GDI base at dusk.'],
  ['firestorm-cityscape-devils-tongue-attack', "Firestorm, Cityscape: two Devil's Tongue flame tanks inside a rival Nod base."],
  ['tiberian-sun-tunnel-training-snow-battle', 'Tiberian Sun, Tunnel Training: a GDI base under attack in the snow.'],
  ['firestorm-xcapades-gdi-snow-base', 'Firestorm, Xcapades: a GDI base on the ice, Titans on guard by a Tiberium field.'],
  ['tiberian-sun-grand-canyon-wide', 'Tiberian Sun, Grand Canyon: a GDI base above the road and river bridge, 1920×1080.'],
];

// Official Westwood Studios press art for Tiberian Sun, credited to its owners in every caption.
const PRESS = '/img/press/tiberian-sun';
const TS_ART = [
  ['gdi', 'GDI', 'The Global Defense Initiative.', 'GDI logo'],
  ['nod', 'Brotherhood of Nod', 'Kane\'s Brotherhood of Nod.', 'Brotherhood of Nod logo'],
  ['cabal', 'CABAL', 'The Computer Assisted Biologically Augmented Lifeform, Nod\'s AI.', 'CABAL, the Nod AI'],
];
const PRESS_CREDIT = 'Official Westwood Studios press art. © Electronic Arts Inc.';

const DOCS = [
  { title: 'Build and run', href: 'https://github.com/DasSheep/reTS/wiki/Build-from-source', body: 'Prerequisites, building the client from source, running it against your game data, and testing.' },
  { title: 'Architecture', href: 'https://github.com/DasSheep/reTS/wiki/Architecture-overview', body: 'How the engine is put together: crates, modules, the game loop, determinism, content loading and rendering.' },
  { title: 'Engine Reference', href: 'https://github.com/DasSheep/reTS/wiki/Engine-Reference', body: 'Exactly how the engine behaves, system by system, with what is confirmed for each game.' },
  { title: 'For AI agents', href: 'https://github.com/DasSheep/reTS/wiki/For-AI-agents', body: 'The whole wiki as a git repository of markdown, status as JSON, and the MCP gateway into the engine.' },
];

const PILLARS = [
  {
    title: 'Faithful first',
    body: 'Same rules, same timing, same quirks. The simulation is checked against the original game frame by frame, and anything that does not match is a bug.',
  },
  {
    title: 'Standalone',
    body: 'A native engine written in Rust for modern systems. It needs no original executable and no compatibility layer. You bring your own copy of the game data.',
  },
  {
    title: 'Built to grow',
    body: 'Once the classic games run faithfully, a Modern mode is planned: bigger maps, more players, multicore simulation and a GPU renderer, on the same rules and art.',
  },
];

export default function Home() {
  return (
    <Layout
      title="Tiberian Sun and Red Alert 2, rebuilt in Rust"
      description="reTS is a faithful, standalone Rust engine for Tiberian Sun, Firestorm, Red Alert 2 and Yuri's Revenge. Bring your own game data.">
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <img src="/img/brand/rets-wordmark-solid-white.svg" alt="reTS" className={styles.wordmark} />
          <p className={styles.tagline}>
            The Tiberian Sun and Red Alert 2 engine, rebuilt in Rust and faithful to the original down to the frame.
          </p>
          <div className={styles.buttons}>
            <a className="button button--primary button--lg" href="https://rets-web.dassheep.tech">Play in your browser</a>
            <a className="button button--secondary button--lg" href="https://github.com/DasSheep/reTS/wiki">Read the docs</a>
            <Link className="button button--secondary button--lg" to="/status">Where it stands</Link>
          </div>
        </div>
      </header>
      <main className="container margin-vert--lg">
        <section className={styles.pillars}>
          {PILLARS.map((p) => (
            <div key={p.title} className={styles.pillar}>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </div>
          ))}
        </section>

        <section className={`margin-vert--xl ${styles.game}`}>
          <figure className={styles.boxart}>
            <img src={`${PRESS}/ts-boxart.png`} alt="Command & Conquer: Tiberian Sun box art" loading="lazy" />
            <figcaption>Tiberian Sun box art. {PRESS_CREDIT}</figcaption>
          </figure>
          <div className={styles.gameWords}>
            <img src={`${PRESS}/ts-logo.png`} alt="Command & Conquer: Tiberian Sun" className={styles.gameLogo} />
            <p>
              The Second Tiberium War, 2030. GDI and the Brotherhood of Nod fight over a world Tiberium is
              remaking, and with Firestorm the Nod AI CABAL turns on both. Tiberian Sun and Firestorm are
              the first games reTS plays end to end.
            </p>
            <div className={styles.factions}>
              {TS_ART.map(([file, name, body, alt]) => (
                <figure key={file} className={styles.faction}>
                  <img src={`${PRESS}/${file}.png`} alt={alt} loading="lazy" />
                  <figcaption><strong>{name}</strong> {body}</figcaption>
                </figure>
              ))}
            </div>
            <p className={styles.small}>
              Box art, logos and CABAL: {PRESS_CREDIT} Shown with credit; they are not part of reTS.
            </p>
          </div>
        </section>

        <section className="margin-vert--xl">
          <h2>Documentation</h2>
          <div className={styles.pillars}>
            {DOCS.map((d) => (
              <a key={d.href} href={d.href} className={styles.docCard}>
                <h3>{d.title}</h3>
                <p>{d.body}</p>
              </a>
            ))}
          </div>
        </section>

        <section className="margin-vert--xl">
          <h2>Where it stands</h2>
          <p>
            Tiberian Sun and Firestorm are playable: skirmish and both campaigns from the original menus to
            the score screen, with movies, saving and random maps. You can{' '}
            <a href="https://rets-web.dassheep.tech">play them in your browser</a> now. Touch controls and a
            sidebar that scales apart from the battlefield are on the way, and Red Alert 2 and Yuri's Revenge
            have started on the same engine.
          </p>
          <Headline />
          <p className={styles.small}>
            Figures come straight from the project's tracker, last updated <AsOf />.{' '}
            <Link to="/status">Full status</Link>
          </p>
        </section>

        <section className="margin-vert--xl">
          <h2>Screenshots</h2>
          <div className={styles.gallery}>
            {SHOTS.map(([file, caption]) => (
              <figure key={file} className={styles.figure}>
                <a href={`/img/shots/${file}.png`}>
                  <img src={`/img/shots/${file}.png`} alt={caption} loading="lazy" />
                </a>
                <figcaption>{caption}</figcaption>
              </figure>
            ))}
          </div>
          <p className={styles.small}>
            Drawn by the reTS engine from installed game data. These are computer-versus-computer
            skirmishes with the map revealed.
          </p>
        </section>

        <section className={`margin-vert--xl ${styles.westwood}`}>
          <figure className={styles.westwoodLogo}>
            <img src={`${PRESS}/westwood-logo.png`} alt="Westwood Studios logo" loading="lazy" />
            <figcaption>Westwood Studios logo. {PRESS_CREDIT}</figcaption>
          </figure>
          <div>
          <h2>Made by Westwood</h2>
          <p>
            Tiberian Sun, Firestorm, Red Alert 2 and Yuri's Revenge were created by Westwood Studios
            between 1999 and 2001. Every rule, timing and quirk reTS reproduces is their design, and
            the art, music and voices you see and hear are theirs, loaded from your own copy of the
            games. <Link to="/credits">Credits</Link>
          </p>
          </div>
        </section>

        <section className="margin-vert--xl">
          <h2>What you need</h2>
          <p>
            The reTS engine ships no game code or assets. To play, you need your own copy of the
            games. Tiberian Sun and Firestorm were made freeware by EA in 2010. Play in your browser at{' '}
            <a href="https://rets-web.dassheep.tech">rets-web.dassheep.tech</a>; desktop builds will follow, and
            the <Link to="/devblog">devblog</Link> will announce them.
          </p>
        </section>
      </main>
    </Layout>
  );
}
