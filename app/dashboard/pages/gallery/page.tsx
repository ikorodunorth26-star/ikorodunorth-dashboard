import { PageIntroView } from "@/view/dashboard/pageIntroView"
import { galleryCategoryDefaults, galleryListingDefaults } from "@/lib/listing-defaults"

const GalleryIntroPage = () => (
  <PageIntroView
    pageKey="gallery"
    heading="Gallery introduction"
    blurb="Edit the gallery introduction, album headings and category filters."
    publicPath="/gallery"
    defaultLabel="Visual Record"
    defaultTitle="Gallery"
    defaultDescription="Photographs from council events, community engagements, project handovers and programmes across Ikorodu North."
    defaultCategories={galleryCategoryDefaults}
    copyFields={[
      { key: "heading", label: "Albums heading", fallback: galleryListingDefaults.heading },
      { key: "eyebrow", label: "Albums small heading", fallback: galleryListingDefaults.eyebrow },
      { key: "filterLabel", label: "Filter label", fallback: galleryListingDefaults.filterLabel },
      { key: "filterEmpty", label: "Filter empty message", fallback: galleryListingDefaults.filterEmpty },
      { key: "empty", label: "Empty message", fallback: galleryListingDefaults.empty },
      { key: "backLabel", label: "Album back button", fallback: galleryListingDefaults.backLabel },
      { key: "relatedNews", label: "Related news button", fallback: galleryListingDefaults.relatedNews },
      { key: "photosTitle", label: "Photographs heading", fallback: galleryListingDefaults.photosTitle },
      { key: "moreTitle", label: "More albums heading", fallback: galleryListingDefaults.moreTitle },
    ]}
  />
)

export default GalleryIntroPage
