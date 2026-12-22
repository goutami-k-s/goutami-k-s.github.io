const travellers = [
  { name: 'Nani', initial: 'N' },
  { name: 'Mum', initial: 'M' },
  { name: 'Riya', initial: 'R' },
  { name: 'Arun', initial: 'A' },
];

const berthTypes = [
  ['L', 'Lower'], ['M', 'Middle'], ['U', 'Upper'], ['L', 'Lower'],
  ['M', 'Middle'], ['U', 'Upper'], ['SL', 'Side lower'], ['SU', 'Side upper'],
];

const trains = [
  { name: 'Evening Express', departure: '20:40', arrival: '05:10', open: [2, 3, 5, 6, 8, 10, 13, 14, 16, 17, 19, 23] },
  { name: 'Night Express', departure: '22:15', arrival: '06:35', open: [2, 3, 7, 12, 17, 18, 19, 20, 22, 21, 23, 24] },
].map(train => ({
  ...train,
  berths: Array.from({ length: 24 }, (_, index) => ({
    number: index + 1,
    bay: Math.floor(index / 8) + 1,
    code: berthTypes[index % 8][0],
    type: berthTypes[index % 8][1],
    open: train.open.includes(index + 1),
  })),
}));

const lowerToggle = document.querySelector('#needs-lower');
const togetherToggle = document.querySelector('#needs-together');
const summary = document.querySelector('#comparison-summary');
const options = document.querySelector('#train-options');

function findPlan(berths, needsLower, needsTogether) {
  const available = berths.filter(berth => berth.open);
  let best = null;
  let bestScore = -Infinity;

  function compare(start, group) {
    if (group.length < travellers.length) {
      const remaining = travellers.length - group.length;
      for (let index = start; index <= available.length - remaining; index += 1) {
        compare(index + 1, [...group, available[index]]);
      }
      return;
    }

    const bayCount = new Set(group.map(berth => berth.bay)).size;
    const lower = group.find(berth => berth.code === 'L' || berth.code === 'SL');
    if ((needsTogether && bayCount > 1) || (needsLower && !lower)) return;

    const span = group.at(-1).number - group[0].number;
    const score = -bayCount * berths.length - span;
    if (score > bestScore) {
      bestScore = score;
      best = {
        bayCount,
        seats: needsLower ? [lower, ...group.filter(berth => berth !== lower)] : group,
      };
    }
  }

  compare(0, []);
  return best;
}

function renderBerth(berth, seats) {
  const passenger = travellers[seats.indexOf(berth)];
  const state = passenger ? 'assigned' : berth.open ? 'open' : 'taken';
  const detail = passenger ? passenger.name : berth.open ? 'Open' : 'Taken';
  return `<div class="berth ${state}" role="listitem" aria-label="Berth ${berth.number}, ${berth.type}, ${detail}">
    <span aria-hidden="true">${berth.number}<small>${berth.code}</small></span>
    ${passenger ? `<b aria-hidden="true">${passenger.initial}</b>` : ''}
  </div>`;
}

function renderTrain(train, needsLower, needsTogether) {
  const matchingPlan = findPlan(train.berths, needsLower, needsTogether);
  const plan = matchingPlan ?? findPlan(train.berths, needsLower, false);
  const split = plan && plan.bayCount > 1;
  const explanation = matchingPlan
    ? split ? 'Four berths available across two bays.' : 'Four berths available in one bay.'
    : plan ? 'Keeping Nani’s lower berth splits the family across bays.' : 'No lower berth available for Nani.';
  const map = [1, 2, 3].map(bay => {
    const berths = train.berths.filter(berth => berth.bay === bay);
    const seats = plan?.seats ?? [];
    return `<div class="bay">
      <p>Bay ${bay}</p>
      <div class="bay-seats" role="list" aria-label="Bay ${bay} berths">
        <div role="presentation" class="main-berths">${berths.slice(0, 6).map(berth => renderBerth(berth, seats)).join('')}</div>
        <div role="presentation" class="side-berths">${berths.slice(6).map(berth => renderBerth(berth, seats)).join('')}</div>
      </div>
    </div>`;
  }).join('');
  const allocation = plan ? travellers.map((passenger, index) => {
    const berth = plan.seats[index];
    return `<div><dt>${passenger.name}</dt><dd>${berth.number} · ${berth.type}</dd></div>`;
  }).join('') : '';

  return {
    matches: Boolean(matchingPlan),
    html: `<article class="train" data-match="${Boolean(matchingPlan)}">
      <header class="train-header">
        <div><h3>${train.name}</h3><p>${train.departure} → ${train.arrival} next day</p></div>
        <span>${train.open.length} open</span>
      </header>
      <div class="train-result"><strong>${matchingPlan ? 'Matches your needs' : 'Needs a compromise'}</strong><p>${explanation}</p></div>
      <div class="coach">${map}</div>
      ${allocation ? `<dl class="allocation" aria-label="Sample berth allocation">${allocation}</dl>` : ''}
    </article>`,
  };
}

function updateComparison() {
  const results = trains.map(train => renderTrain(train, lowerToggle.checked, togetherToggle.checked));
  const matches = trains.filter((_, index) => results[index].matches);
  summary.textContent = matches.length === 1
    ? `${matches[0].name} is the only train that matches both requirements.`
    : matches.length === 2 ? 'Both trains match your selected requirements.'
      : 'Neither train matches your selected requirements.';
  options.innerHTML = results.map(result => result.html).join('');
}

lowerToggle.addEventListener('change', updateComparison);
togetherToggle.addEventListener('change', updateComparison);
updateComparison();
