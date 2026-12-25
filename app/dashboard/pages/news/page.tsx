import { PageIntroView } from "@/view/dashboard/pageIntroView"
import { newsPageDefaults } from "@/lib/government-defaults"

const NewsIntroPage = () => (
  <PageIntroView
    pageKey="news"
    heading="News page introduction"
    blurb="Edit the small heading, page title and short introduction for the news listing."
    publicPath="/news"
    defaultLabel={newsPageDefaults.label}
    defaultTitle={newsPageDefaults.title}
    defaultDescription={newsPageDefaults.description}
  />
)

export default NewsIntroPage
