import { PageIntroView } from "@/view/dashboard/pageIntroView"
import { projectsPageDefaults } from "@/lib/government-defaults"

const ProjectsIntroPage = () => (
  <PageIntroView
    pageKey="projects"
    heading="Projects page introduction"
    blurb="Edit the small heading, page title and short introduction for the projects listing."
    publicPath="/projects"
    defaultLabel={projectsPageDefaults.label}
    defaultTitle={projectsPageDefaults.title}
    defaultDescription={projectsPageDefaults.description}
  />
)

export default ProjectsIntroPage
