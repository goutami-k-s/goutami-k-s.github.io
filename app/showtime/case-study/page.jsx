import '../showtime.css'

export const metadata = {
  title: 'Switch Showtime · UX case study',
  description: 'A BookMyShow concept for moving confirmed cinema tickets to a later screening.',
}

export default function CaseStudy() {
  return <div className="swap-page">
    <header className="swap-top"><div className="swap-top-inner">
      <a href="/projects/" className="swap-home">← All case studies</a>
      <span>Independent BookMyShow concept</span>
    </div></header>
    <main className="swap-main swap-case">
      <div className="swap-intro">
        <h1>Switch Showtime</h1>
        <p>How can two people move a confirmed movie booking without risking the seats they already paid for?</p>
        <a className="swap-button" href="/showtime/">Try the interactive demo <span aria-hidden="true">→</span></a>
      </div>
      <img className="swap-case-cover" src="/showtime/cover.png" width="1600" height="1200" alt="Monsoon Line tickets being moved from the 7:10 PM screening to the 8:30 PM screening" />
      <div className="swap-case-story">
        <section>
          <h2>When plans change</h2>
          <p>You booked two seats for 7:10 PM. A later screening of the same movie works better, but you want to know whether you can sit together and how much the switch will cost before giving up your booking.</p>
        </section>
        <section>
          <h2>Review the new seats first</h2>
          <p>Start from the existing ticket, pick a later show and choose an adjacent pair. The review puts both bookings side by side and shows the exact difference. A successful swap updates the ticket. If the new seats sell before confirmation, the original booking stays valid.</p>
        </section>
        <section>
          <h2>When a swap makes sense for the cinema</h2>
          <p>A later seat might sell at full price, and the released seat might go empty. The demo closes swaps 90 minutes before the original show and limits swaps into high-demand screenings. The cutoff is a pilot assumption.</p>
        </section>
        <section>
          <h2>What I’d test</h2>
          <p>Ask people to move two tickets and explain which seats they still own if the swap fails. For a cinema pilot, compare ticket revenue across both screenings, how often released seats resell, and how often later shows sell out.</p>
          <p className="swap-case-note">Concept prototype with a fictional film, sample prices and simulated seat availability.</p>
        </section>
      </div>
    </main>
  </div>
}
