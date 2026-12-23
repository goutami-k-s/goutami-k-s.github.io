export default function ProjectExhibit() {
  return (
    <div className="case-exhibit">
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
        <article className="case-feature">
          <a className="case-image showtime-cover" href="/showtime/case-study/" aria-label="Read the Switch Showtime case study">
            <img src="/showtime/cover.png" alt="Switch Showtime movie ticket changing from 7:10 PM to 8:30 PM" width="1600" height="1200" />
          </a>
          <div className="case-copy">
            <p className="case-category">Cinema ticketing · UX case study</p>
            <h3>Switch Showtime</h3>
            <p>Move two cinema tickets to a later screening and keep the original booking until the swap is confirmed.</p>
            <div className="work-actions"><a href="/showtime/case-study/">Read case study ↗</a><a className="case-secondary" href="/showtime/">Try prototype ↗</a></div>
          </div>
        </article>
      </div>
    </div>
  )
}
