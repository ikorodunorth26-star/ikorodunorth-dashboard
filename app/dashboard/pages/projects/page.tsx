import { PageIntroView } from "@/view/dashboard/pageIntroView"
import { projectsPageDefaults } from "@/lib/government-defaults"
import { projectCategoryDefaults, projectsListingDefaults } from "@/lib/listing-defaults"

const ProjectsIntroPage = () => (
  <PageIntroView
    pageKey="projects"
    heading="Projects page introduction"
    blurb="Edit the projects listing introduction, headings, search labels and category filters."
    publicPath="/projects"
    defaultLabel={projectsPageDefaults.label}
    defaultTitle={projectsPageDefaults.title}
    defaultDescription={projectsPageDefaults.description}
    defaultCategories={projectCategoryDefaults}
    copyFields={[
      { key: "featuredTitle", label: "Featured heading", fallback: projectsListingDefaults.featuredTitle },
      { key: "listTitle", label: "List heading", fallback: projectsListingDefaults.listTitle },
      { key: "searchLabel", label: "Search label", fallback: projectsListingDefaults.searchLabel },
      { key: "searchPlaceholder", label: "Search placeholder", fallback: projectsListingDefaults.searchPlaceholder },
      { key: "empty", label: "Empty message", fallback: projectsListingDefaults.empty },
      { key: "cardCta", label: "Project card button", fallback: projectsListingDefaults.cardCta },
      { key: "backLabel", label: "Project back button", fallback: projectsListingDefaults.backLabel },
      { key: "relatedTitle", label: "Other projects heading", fallback: projectsListingDefaults.relatedTitle },
      { key: "facebookCta", label: "Facebook updates button", fallback: projectsListingDefaults.facebookCta },
      { key: "filterEmpty", label: "Filter empty message", fallback: projectsListingDefaults.filterEmpty },
      { key: "otherEmpty", label: "No other projects message", fallback: projectsListingDefaults.otherEmpty },
      { key: "suggestTitle", label: "Suggest banner heading", fallback: projectsListingDefaults.suggestTitle },
      { key: "suggestDescription", label: "Suggest banner text", fallback: projectsListingDefaults.suggestDescription },
      { key: "suggestCta", label: "Suggest banner button", fallback: projectsListingDefaults.suggestCta },
    ]}
  />
)

export default ProjectsIntroPage
