import ProjectExhibit from '../project-exhibit'

export const metadata = {
  title: 'Case studies · Goutami K S',
  description: 'Three interactive UX case studies by Goutami K S.',
}

export default function ProjectsPage() {
  return <main className="projects-index">
    <a href="/">← Goutami’s studio</a>
    <ProjectExhibit />
  </main>
}
