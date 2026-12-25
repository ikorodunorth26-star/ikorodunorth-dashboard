import { PageIntroView } from "@/view/dashboard/pageIntroView"

const ManagementIntroPage = () => (
  <PageIntroView
    pageKey="management"
    heading="Management Team introduction"
    blurb="Edit the small heading, page title and short introduction for the Management Team page."
    publicPath="/government/management-team"
    defaultLabel="Administration"
    defaultTitle="Management Team"
    defaultDescription="Meet the officers who run day-to-day administration and coordinate the council’s departments."
  />
)

export default ManagementIntroPage
