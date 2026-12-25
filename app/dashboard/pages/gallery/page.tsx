import { PageIntroView } from "@/view/dashboard/pageIntroView"

const GalleryIntroPage = () => (
  <PageIntroView
    pageKey="gallery"
    heading="Gallery introduction"
    blurb="Edit the small heading, page title and short introduction for the public gallery."
    publicPath="/gallery"
    defaultLabel="Visual Record"
    defaultTitle="Gallery"
    defaultDescription="Photographs from council events, community engagements, project handovers and programmes across Ikorodu North."
  />
)

export default GalleryIntroPage
