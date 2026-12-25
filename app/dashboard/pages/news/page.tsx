import { PageIntroView } from "@/view/dashboard/pageIntroView"
import { newsPageDefaults } from "@/lib/government-defaults"
import { newsCategoryDefaults, newsListingDefaults } from "@/lib/listing-defaults"

const NewsIntroPage = () => (
  <PageIntroView
    pageKey="news"
    heading="News page introduction"
    blurb="Edit the news listing introduction, search labels and category filters."
    publicPath="/news"
    defaultLabel={newsPageDefaults.label}
    defaultTitle={newsPageDefaults.title}
    defaultDescription={newsPageDefaults.description}
    defaultCategories={newsCategoryDefaults}
    copyFields={[
      { key: "searchLabel", label: "Search label", fallback: newsListingDefaults.searchLabel },
      { key: "searchPlaceholder", label: "Search placeholder", fallback: newsListingDefaults.searchPlaceholder },
      { key: "empty", label: "Empty message", fallback: newsListingDefaults.empty },
      { key: "latestTitle", label: "Latest updates heading", fallback: newsListingDefaults.latestTitle },
      { key: "latestEyebrow", label: "Latest updates small heading", fallback: newsListingDefaults.latestEyebrow },
      { key: "filterEmpty", label: "Filter empty message", fallback: newsListingDefaults.filterEmpty },
      { key: "featuredCta", label: "Featured story button", fallback: newsListingDefaults.featuredCta },
      { key: "backLabel", label: "Article back button", fallback: newsListingDefaults.backLabel },
      { key: "relatedTitle", label: "Related news heading", fallback: newsListingDefaults.relatedTitle },
      { key: "galleryCta", label: "Gallery album button", fallback: newsListingDefaults.galleryCta },
      { key: "captionFallback", label: "Missing caption text", fallback: newsListingDefaults.captionFallback },
    ]}
  />
)

export default NewsIntroPage
