const examples = [
  {
    id: 'figma',
    title: 'Figma',
    description: 'Rebuild the size picker with Auto Layout and one reusable button component. Give it default and selected states.',
  },
  {
    id: 'wireframe',
    title: 'Wireframing',
    description: 'Sketch the product page in grey boxes. Place “Compare with my jeans” beside the size choices, where shoppers need it.',
  },
  {
    id: 'prototype',
    title: 'Prototyping',
    description: 'Connect the three steps so a shopper can measure their own jeans, switch sizes, and see the comparison change.',
  },
  {
    id: 'testing',
    title: 'Usability testing',
    description: 'Ask a shopper to find the closest fit. Watch where they place the tape and ask them to explain the result.',
  },
]

function SkillVisual({id}){
  if(id==='figma')return (
    <div className="skill-visual skill-figma" role="img" aria-label="A size button component shown in two variants, default and selected">
      <div className="mini-variants" aria-hidden="true">
        <span>Size picker</span>
        <div><div><strong>28</strong><small>Default</small></div><div><strong>30</strong><small>Selected</small></div></div>
      </div>
    </div>
  )
  if(id==='wireframe')return (
    <div className="skill-visual skill-wire" role="img" aria-label="A low-fidelity product page sketch with a Compare fit button below size selection">
      <div className="mini-wire" aria-hidden="true">
        <div className="mini-image"><i /></div>
        <div className="mini-wire-form"><div /><div /><span>28 30</span><b>Compare fit</b></div>
      </div>
    </div>
  )
  if(id==='prototype')return (
    <div className="skill-visual skill-prototype" role="img" aria-label="Three connected screens in order: Choose size, Measure, and Compare">
      <div className="mini-flow" aria-hidden="true">
        <span>Choose size</span><i>→</i><span>Measure</span><i>→</i><span>Compare</span>
      </div>
    </div>
  )
  return (
    <div className="skill-visual skill-testing" role="img" aria-label="A planned test asks shoppers to find the closest length, then observes how they use the tape measure">
      <div className="mini-test" aria-hidden="true"><small>TEST TASK</small><b>Find the closest length.</b><span>Watch where the tape goes.</span></div>
    </div>
  )
}

export default function SkillsExhibit(){
  return (
    <div className="skills-exhibit">
      <header className="skills-intro">
        <h2>Skills in practice</h2>
        <p>Four ways to practise UI/UX with Denim Fit.</p>
      </header>
      <div className="skills-grid">
        {examples.map(item=>(
          <figure key={item.id} className="skill-piece">
            <SkillVisual id={item.id} />
            <figcaption><h3>{item.title}</h3><p>{item.description}</p></figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}
