import Script from 'next/script'
import SkillsExhibit from './skills-exhibit'

const email='goutamiks2608@gmail.com'
const showFirstVisitIntro=`
  try {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches &&
        !localStorage.getItem('goutami-paper-intro-seen')) {
      document.getElementById('studio-loader').hidden = false;
      localStorage.setItem('goutami-paper-intro-seen', '1');
    }
  } catch {}
`
const rooms=[
  {id:'about',name:'About',title:'Meet Goutami'},
  {id:'hobbies',name:'Hobbies',title:'Outside design'},
  {id:'skills',name:'Skills',title:'Skills in practice'},
  {id:'work',name:'Projects',title:'Case studies'},
]
const pastimes=[
  {id:'sketchbook',name:'The sketchbook',format:'Drawing',text:'I like putting pencil to paper and seeing where a sketch takes me.',image:'An open sketchbook with a pencil drawing of a leafy sprig'},
  {id:'easel',name:'The easel',format:'Painting',text:'Painting gives me time to play with colour, texture and light.',image:'A small easel with a landscape painting and a palette'},
  {id:'microphone',name:'The microphone',format:'Singing',text:'I love music, and singing is one of my favourite ways to spend a quiet moment.',image:'A stand microphone next to a handwritten musical staff'},
]
export default function Page(){
  return <>
    <Script src="/studio.js" strategy="afterInteractive" />
    <a className="skip" href="#projects" data-room-link="work">Skip to projects</a>
    <main>
      <section id="conservatory" className="conservatory" data-state="front" aria-labelledby="site-title">
        <div className="poster" aria-hidden="true" />
        <div id="world" className="world" aria-hidden="true" />
        <div id="studio-loader" className="studio-loader" aria-hidden="true" hidden suppressHydrationWarning>
          <div className="loader-paper loader-paper-left" />
          <div className="loader-paper loader-paper-right" />
          <div className="loader-caption">
            <p id="studio-loader-percent">0%</p>
            <span>Loading the studio</span>
          </div>
        </div>
        <script id="studio-intro-preference" dangerouslySetInnerHTML={{__html:showFirstVisitIntro}} />
        <p className="entrance-sign" aria-hidden="true">UI/UX Portfolio</p>
        <div id="entry" className="entry">
          <h1 id="site-title" className="sr-only">Goutami K S · UI/UX portfolio</h1>
          <a id="enter" href="#projects">Open the studio <span aria-hidden="true">↗</span></a>
        </div>
        <div className="studio-hud" id="studio-hud" hidden>
          <button id="back-front" type="button">← Entrance</button>
          <p id="place" role="status">Gallery hallway</p>
        </div>
        <div id="studio-welcome" className="studio-welcome" hidden>
          <p className="welcome-message">Hi, I’m Goutami. Welcome to my studio!</p>
          <p className="welcome-title">Entry-level UI/UX Designer</p>
        </div>
        <div id="room-pins" className="room-pins" hidden>
          {rooms.map(r=><button key={r.id} type="button" data-room={r.id} data-pin={r.id}>{r.name}</button>)}
        </div>
        <div id="room-notes" className="room-notes" hidden>
          {rooms.map(r=><section key={r.id} data-note={r.id} aria-label={r.title} hidden>
             {r.id==='work'?<div className="case-exhibit">
               <h2>Case studies</h2>
               <div className="case-wall">
                 <article className="case-feature">
                   <a className="case-image" href="/denim/case-study.html" aria-label="Read the Denim Fit case study">
                     <img src="/denim/Dribbble-02-Screens.png" alt="Denim Fit screens for selecting, measuring and comparing jeans sizes" width="1600" height="1200" />
                   </a>
                   <div className="case-copy">
                     <p className="case-category">E-commerce · UX case study</p>
                     <h3>Denim Fit</h3>
                     <p>How might shoppers choose jeans online by comparing them with a pair they already own?</p>
                     <div className="work-actions"><a href="/denim/case-study.html">Read case study ↗</a><a className="case-secondary" href="/denim/Denim-fit.html">Try prototype ↗</a></div>
                   </div>
                 </article>
                 <article className="case-feature">
                   <a className="case-image rail-cover" href="/rail/" aria-label="Read the Can We Travel Together case study">
                     <div className="rail-cover-art" aria-hidden="true">
                       <div className="rail-cover-label">12 berths · Two trains</div>
                       <div className="rail-cover-coaches">
                         <div><span>Evening Express</span><div className="rail-cover-seats rail-cover-split"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></div>
                         <div><span>Night Express</span><div className="rail-cover-seats rail-cover-together"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></div>
                       </div>
                     </div>
                   </a>
                   <div className="case-copy">
                     <p className="case-category">Rail travel · UX case study</p>
                     <h3>Can We Travel Together?</h3>
                     <p>Compare two trains and find a lower berth near the rest of the family.</p>
                     <div className="work-actions"><a href="/rail/">Read case study ↗</a><a className="case-secondary" href="/rail/#demo">Try prototype ↗</a></div>
                   </div>
                 </article>
                 <aside className="case-reserve" aria-label="Space for future case studies">
                   <p>More work to come</p>
                 </aside>
               </div>
             </div>:null}
             {r.id==='hobbies'?<div className="hobbies-exhibit">
               <header className="hobbies-intro">
                 <h2>Outside design</h2>
                 <p>Three things I make time for.</p>
               </header>
               <div className="hobbies-collection">
                 {pastimes.map(item=><figure className="hobby-piece" key={item.id}>
                   <div className={'hobby-illustration hobby-'+item.id} role="img" aria-label={item.image} />
                   <figcaption>
                     <p className="hobby-format">{item.format}</p>
                     <h3>{item.name}</h3>
                     <p>{item.text}</p>
                   </figcaption>
                 </figure>)}
               </div>
             </div>:null}
             {r.id==='skills'?<SkillsExhibit />:null}
             {r.id==='about'?<div className="about-exhibit">
               <div className="about-masthead">
                 <div className="about-portrait" aria-hidden="true"><img src="/art/character.png" alt="" width="600" height="900" /></div>
                 <div>
                   <h2>Goutami K S</h2>
                   <p className="about-role">Entry-level UI/UX Designer</p>
                   <p className="about-intro">I’m looking for my first UI/UX design role.</p>
                 </div>
               </div>
               <dl className="about-facts">
                 <div><dt>Field of study</dt><dd>Computer Science</dd></div>
                 <div><dt>Graduated</dt><dd className="about-year">2025</dd></div>
                 <div><dt>Studied in</dt><dd>Belagavi</dd></div>
                 <div><dt>Based in</dt><dd>Shimoga</dd></div>
               </dl>
               <dl className="about-university"><div><dt>University</dt><dd>Visvesvaraya Technological University</dd></div></dl>
               <div className="about-actions"><a href={'mailto:'+email}>Email ↗</a><a href="https://www.behance.net/goutamiks">Behance ↗</a></div>
             </div>:null}
          </section>)}
        </div>
        <nav id="scene-menu" className="scene-menu" aria-label="Studio navigation" hidden>
          <button type="button" id="walk-back" aria-label="Walk backwards">↑</button>
          <button type="button" id="hall" aria-pressed="true">Hall</button>
          {rooms.map(r=><button key={r.id} type="button" data-room={r.id} aria-pressed="false">{r.name}</button>)}
          <button type="button" id="walk-next" aria-label="Walk forwards">↓</button>
        </nav>
      </section>
    </main>
  </>
}
