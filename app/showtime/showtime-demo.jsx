'use client'

import { useLayoutEffect, useRef, useState } from 'react'

const original = { time: '7:10 PM', screen: 2, seats: 'F7–F8', total: 640 }
const shows = [
  { time: '8:30 PM', screen: 4, total: 680, open: ['G4', 'G5', 'H5', 'H6', 'J7', 'J8'] },
  { time: '9:45 PM', screen: 2, total: 640, open: ['F3', 'F4', 'H7', 'H8', 'J4', 'J5'] },
]
const rows = ['F', 'G', 'H', 'J']
const columns = [3, 4, 5, 6, 7, 8]
const cutoffMinutes = 90
const steps = [
  ['booking', 'Booking'],
  ['choose', 'Show & seats'],
  ['review', 'Review'],
]

function Ticket({ booking, changed }) {
  return (
    <article className="swap-ticket" aria-label="Active movie ticket">
      <div className="swap-ticket-top">
        <span>{changed ? 'Updated booking' : 'Your booking'}</span>
        <span className="swap-ticket-status">Confirmed</span>
      </div>
      <div className="swap-film">
        <img src="/showtime/monsoon-line.jpg" alt="" width="560" height="840" />
        <div>
          <p className="swap-film-format">Hindi · 2D</p>
          <h2>Monsoon Line</h2>
          <p className="swap-cinema">Grand Arcade Cinema <span>Bengaluru</span></p>
        </div>
      </div>
      <div className="swap-ticket-details" key={booking.time}>
        <dl>
          <div><dt>Today at</dt><dd>{booking.time}</dd></div>
          <div><dt>Screen</dt><dd>{booking.screen}</dd></div>
          <div><dt>2 seats</dt><dd>{booking.seats}</dd></div>
        </dl>
        <div className="swap-ticket-tail"><span>Booking ML-2841</span><span>Ticket total <strong>₹{booking.total}</strong></span></div>
      </div>
    </article>
  )
}

export default function ShowtimeDemo() {
  const [step, setStep] = useState('booking')
  const [showIndex, setShowIndex] = useState(0)
  const [pairIndex, setPairIndex] = useState(1)
  const [lostPairs, setLostPairs] = useState({})
  const [committed, setCommitted] = useState(null)
  const [conflict, setConflict] = useState(false)
  const [outcome, setOutcome] = useState('success')
  const title = useRef(null)
  const previousStep = useRef(step)

  const show = shows[showIndex]
  const pair = show.open.slice(pairIndex * 2, pairIndex * 2 + 2)
  const lost = lostPairs[showIndex] ?? []
  const priceDifference = show.total - original.total
  const seats = pair.join('–')

  useLayoutEffect(() => {
    if (step !== previousStep.current) title.current?.focus()
    previousStep.current = step
  }, [step])

  function reset(scenario = outcome) {
    const firstShow = scenario === 'demand' ? 1 : 0
    setCommitted(null)
    setShowIndex(firstShow)
    setPairIndex(1)
    setConflict(false)
    setLostPairs({})
    setStep('booking')
  }

  function chooseShow(index) {
    setShowIndex(index)
    setPairIndex([1, 0, 2].find(candidate => !lostPairs[index]?.includes(candidate)) ?? -1)
  }

  function confirmSwap() {
    if (outcome === 'conflict' && !conflict) {
      const unavailable = [...lost, pairIndex]
      setLostPairs({ ...lostPairs, [showIndex]: unavailable })
      setPairIndex(-1)
      setConflict(true)
      setStep('choose')
      return
    }
    setCommitted({ ...show, seats })
    setStep('complete')
  }

  return (
    <div className="swap-page">
      <header className="swap-top"><div className="swap-top-inner">
        <a href="/" className="swap-home">← <span>Goutami’s studio</span></a>
        <span>Independent BookMyShow concept</span>
      </div></header>
      <main className="swap-main">
        <div className="swap-intro">
          <h1>Switch Showtime</h1>
          <p>Plans changed? Move your tickets to a later screening at the same cinema.</p>
        </div>
        <div className="swap-layout">
          <Ticket booking={committed ?? original} changed={Boolean(committed)} />
          <section className="swap-panel" aria-labelledby="swap-step">
            {step !== 'complete' && <ol className="swap-steps" aria-label="Swap progress">
              {steps.map(([id, label], index) => (
                <li key={id} aria-current={step === id ? 'step' : undefined}>
                  <span aria-hidden="true">{index + 1}</span>{label}
                </li>
              ))}
            </ol>}
            {step === 'booking' && outcome === 'closed' && <>
              <h2 id="swap-step" ref={title} tabIndex={-1}>The swap window has closed</h2>
              <p>Showtime changes close {cutoffMinutes} minutes before the original show in this demo. Your 7:10 PM tickets are still valid.</p>
            </>}
            {step === 'booking' && outcome !== 'closed' && <>
              <h2 id="swap-step" ref={title} tabIndex={-1}>Move your booking</h2>
              <p>{outcome === 'demand' ? 'The 9:45 PM screening has seats together.' : 'You can sit together at either of the later screenings.'}</p>
              <div className="swap-note">Your 7:10 PM tickets stay valid until your new seats are confirmed.</div>
              <button className="swap-button" onClick={() => setStep('choose')}>Change showtime <span aria-hidden="true">→</span></button>
            </>}
            {step === 'choose' && <>
              <h2 id="swap-step" ref={title} tabIndex={-1}>Choose a later show</h2>
              {conflict && <p className="swap-alert" role="alert"><strong>Those seats were just taken.</strong> Your 7:10 PM booking is still confirmed. Try another pair or keep your tickets.</p>}
              <div className="swap-times" role="group" aria-label="Available showtimes">
                {shows.map((option, index) => (
                  <button key={option.time} type="button" aria-pressed={showIndex === index} disabled={outcome === 'demand' && index === 0} onClick={() => chooseShow(index)}>
                    <strong>{option.time}</strong><span>{outcome === 'demand' && index === 0 ? 'Swaps unavailable' : `Screen ${option.screen}`}</span>
                  </button>
                ))}
              </div>
              <div className="swap-map" aria-label="Cinema seat map" role="group">
                <div className="swap-screen">Screen</div>
                {rows.map(row => <div className="swap-row" key={row}>
                  <span aria-hidden="true">{row}</span>
                  {columns.map(column => {
                    const seat = row + column
                    const index = Math.floor(show.open.indexOf(seat) / 2)
                    const available = index >= 0 && !lost.includes(index)
                    return available ? (
                      <button key={seat} type="button" aria-label={`Select seats ${show.open.slice(index * 2, index * 2 + 2).join(' and ')} from seat ${seat}`} aria-pressed={pairIndex === index} onClick={() => setPairIndex(index)}>{column}</button>
                    ) : <span className="swap-unavailable" key={seat} aria-label={`Seat ${seat} unavailable`}>{column}</span>
                  })}
                </div>)}
                <div className="swap-legend" aria-hidden="true"><span>Available</span><span>Selected</span><span>Unavailable</span></div>
              </div>
              <div className="swap-price" aria-live="polite"><span>{pairIndex < 0 ? 'Choose two seats together' : `2 seats · ${seats}`}</span><strong>{priceDifference ? `₹${priceDifference} more` : 'Same price'}</strong></div>
              <button className="swap-button" disabled={pairIndex < 0} onClick={() => setStep('review')}>Review swap <span aria-hidden="true">→</span></button>
              <button className="swap-text-button" onClick={() => reset()}>Keep my 7:10 PM tickets</button>
            </>}
            {step === 'review' && <>
              <h2 id="swap-step" ref={title} tabIndex={-1}>Review your swap</h2>
              <div className="swap-comparison">
                <div><span>Current ticket</span><strong>{original.time}</strong><span>Screen {original.screen} · {original.seats}</span></div>
                <span className="swap-comparison-arrow" aria-hidden="true">→</span>
                <div><span>New ticket</span><strong>{show.time}</strong><span>Screen {show.screen} · {seats}</span></div>
              </div>
              <div className="swap-price"><span>Amount due</span><strong>₹{priceDifference}</strong></div>
              <p>Your old tickets are released once the new ones are confirmed.</p>
              <button className="swap-button" onClick={confirmSwap}>Confirm swap <span aria-hidden="true">→</span></button>
              <button className="swap-text-button" onClick={() => setStep('choose')}>Back to showtimes</button>
            </>}
            {step === 'complete' && <>
              <h2 id="swap-step" ref={title} tabIndex={-1}>You’re all set for {committed.time}</h2>
              <p>Seats <strong>{committed.seats}</strong> are confirmed. Your updated ticket replaces the 7:10 PM booking.</p>
              <button className="swap-button" onClick={() => reset()}>Start over <span aria-hidden="true">↻</span></button>
            </>}
          </section>
        </div>
        <footer className="swap-demo-controls">
          <label htmlFor="swap-outcome">Demo scenario</label>
          <select id="swap-outcome" value={outcome} onChange={event => { setOutcome(event.target.value); reset(event.target.value) }}>
            <option value="success">Seats stay available</option>
            <option value="conflict">Seats sell before confirmation</option>
            <option value="closed">Original show is too soon</option>
            <option value="demand">Later show is in high demand</option>
          </select>
          <span>Sample tickets and prices</span>
        </footer>
        <details className="swap-cinema-notes">
          <summary>When does a swap make sense for the cinema?</summary>
          <p>Say the cinema keeps ₹640 if two guests miss their original show. Moving them to a ₹680 show brings in ₹40 more if those later seats would have stayed empty. If both later seats would have sold at full price and the original seats stay empty, the cinema takes in ₹640 less than it would have without the swap.</p>
          <p>The concept gives the original seats time to resell with a {cutoffMinutes}-minute cutoff and offers swaps only into shows with spare capacity. That cutoff and the prices are illustrative.</p>
          <p>In a pilot, compare ticket revenue across both shows with similar shows without swaps. Track how often released seats resell and whether later shows sell out.</p>
        </details>
      </main>
    </div>
  )
}
