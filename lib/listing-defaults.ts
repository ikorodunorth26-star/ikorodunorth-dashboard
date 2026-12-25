export type CategoryDefault = {
  label: string
  value: string
}

export type LinkDefault = {
  label: string
  href: string
}

export const newsCategoryDefaults: CategoryDefault[] = [
  { label: "All updates", value: "all" },
  { label: "Council", value: "council" },
  { label: "Projects", value: "projects" },
  { label: "Community", value: "community" },
]

export const projectCategoryDefaults: CategoryDefault[] = [
  { label: "All projects", value: "all" },
  { label: "Health", value: "Health" },
  { label: "Water & sanitation", value: "Water & sanitation" },
  { label: "Water", value: "Water" },
  { label: "Roads", value: "Roads" },
  { label: "Education", value: "Education" },
]

export const galleryCategoryDefaults: CategoryDefault[] = [
  { label: "All albums", value: "all" },
  { label: "Council", value: "council" },
  { label: "Projects", value: "projects" },
  { label: "Community", value: "community" },
]

export const mapCategoryDefaults = [
  { id: "government", label: "Government buildings" },
  { id: "health", label: "Health centres" },
  { id: "schools", label: "Schools" },
  { id: "markets", label: "Markets" },
  { id: "commercial", label: "Commercial centres" },
] as const

export const footerGovernmentDefaults: LinkDefault[] = [
  { href: "/government/executive-council", label: "Executive Council" },
  { href: "/government/legislative-house", label: "Legislative Members" },
  { href: "/government/management-team", label: "Management Team" },
  { href: "/government/nulge-exco", label: "NULGE Exco" },
  { href: "/government/departments", label: "Departments" },
]

export const footerExploreDefaults: LinkDefault[] = [
  { href: "/about", label: "About & History" },
  { href: "/landmarks", label: "Landmarks & culture" },
  { href: "/projects", label: "Projects" },
  { href: "/news", label: "News" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
]

export const newsListingDefaults = {
  searchLabel: "Search news",
  searchPlaceholder: "Search news",
  empty: "No news stories are available right now.",
  latestTitle: "Latest updates",
  latestEyebrow: "PROJECTS, PEOPLE & PUBLIC SERVICE",
  filterEmpty: "No updates match your current filter. Try another category or search term.",
  featuredCta: "Read full story",
  backLabel: "Back to News",
  relatedTitle: "Related news",
  galleryCta: "Open full gallery album",
  captionFallback: "[Image caption: describe photo and credit]",
}

export const projectsListingDefaults = {
  featuredTitle: "Featured project",
  listTitle: "All projects",
  searchLabel: "Search projects",
  searchPlaceholder: "Search projects",
  empty: "No projects are available right now.",
  cardCta: "View project",
  filterEmpty: "No projects match your current filter. Try another category or search term.",
  otherEmpty: "No other projects are available right now.",
  backLabel: "Back to projects",
  relatedTitle: "Other projects",
  facebookCta: "Follow updates on Facebook",
  suggestTitle: "Suggest a community project",
  suggestDescription: "Tell the council what your street or ward needs. Suggestions are reviewed by [responsible department].",
  suggestCta: "Suggest a project",
}

export const galleryListingDefaults = {
  heading: "Event albums",
  eyebrow: "COUNCIL, PROJECTS & COMMUNITY",
  filterLabel: "Filter gallery albums by category",
  filterEmpty: "No albums match this filter. Try another category.",
  empty: "No gallery albums are available right now.",
  backLabel: "Back to Gallery",
  relatedNews: "Read the related news story",
  photosTitle: "All photographs",
  moreTitle: "More albums",
}

export const departmentDetailDefaults = {
  heading: "Overview",
  responsibilitiesHeading: "Key responsibilities",
  deskLabel: "Department desk",
  headLabel: "Head of Department",
  hodProfileHeading: "Head of Department",
  hodMeetHeading: "Meet the Head of Department",
  hodPhoneLabel: "Contact number",
  hodViewProfile: "View full profile",
  phoneLabel: "Phone",
  emailLabel: "Email",
  newsEyebrow: "From this desk",
  newsHeading: "Recent news",
  newsEmpty: "News linked to this desk will appear here as it is published.",
  newsCta: "Read story",
  viewAllNews: "All news",
  projectsEyebrow: "On record",
  relatedTitle: "Other departments",
  profileLabel: "View profile",
}

export const profileHighlightDefaults: Record<string, string[]> = {
  "mayor-ameen-olawale-ibrahim-apanisile": [
    "HND Town & Regional Planning (Federal Polytechnic Ilaro); B.Sc Building Survey & Property Management (University of Bolton, UK); MBA Finance (LAUTECH).",
    "Eight years as Vice Chairman before election as Executive Chairman in July 2025.",
    "Leads the New Deal agenda across infrastructure, health, education, sanitation and opportunity.",
    "Selected for the Global Climate Change Champion Award at COP 31 (Turkey, 2026).",
  ],
  "hon-adesanya-mathew-aliu": [
    "Former Secretary to Ikorodu North LCDA (SLG).",
    "Former Supervisory Councillor, including Supervisor for Education.",
    "Elected Vice Chairman on the APC APA-MATH ticket in July 2025.",
  ],
  "hon-mathew-aliu-adesanya": [
    "Former Secretary to Ikorodu North LCDA (SLG).",
    "Former Supervisory Councillor, including Supervisor for Education.",
    "Elected Vice Chairman on the APC APA-MATH ticket in July 2025.",
  ],
  "hon-benson-titilayo-abosede": [
    "Councillor for Ward E2 Erikorodo; elected Leader of the House in July 2025.",
    "Facilitated SPEED UP LAGOS skills training for 500+ residents in Maya, Erikorodo.",
    "Focus on entrepreneurship, poverty reduction and community development.",
  ],
}

export const profileCopyDefaults = {
  label: "Profiles",
  biographyHeading: "Biography",
  highlightsHeading: "At a glance",
  contactHeading: "Contact",
  emailLabel: "Email",
  phoneLabel: "Phone",
  contactEmpty: "Contact details will appear here when published.",
  backLabel: "Back to government",
  viewProfile: "View profile",
  departmentLabel: "Department",
}

export const relatedWorkDefaults = {
  wardProjectsTitle: "Projects",
  wardNewsTitle: "Recent stories",
  wardDesksTitle: "Also involving",
  wardEmpty: "More local work will appear here as it is published.",
  wardEyebrow: "On the ground",
  departmentProjectsTitle: "Projects",
  departmentNewsTitle: "Recent stories",
  departmentEmpty: "Related work will appear here as it is published.",
  communitiesLabel: "Communities",
  departmentsLabel: "Council desks",
  viewProject: "View project",
  readStory: "Read story",
  viewDepartment: "Open desk",
  viewWard: "Open community",
  viewAllProjects: "All projects",
  viewAllNews: "All news",
  galleryLabel: "Gallery",
}

export const footerHeadingDefaults = {
  governmentHeading: "Government",
  wardsHeading: "Wards",
  exploreHeading: "Explore",
  contactHeading: "Contact the council",
  followLabel: "Follow us",
}

export const aboutLandmarksDefaults = {
  eyebrow: "Places & heritage",
  title: "Landmarks & Culture",
  description: "LASUSTECH, the Odogunyan industries, the Ikorodu–Shagamu road, and Eweye Day in Isiu.",
  cta: "See all places",
  empty: "No landmarks are available right now.",
}

export const contactCopyDefaults = {
  deskHeading: "We're here\nto listen.",
  deskDescription: "For general enquiries, council services and community feedback, contact our Public Affairs Unit.",
  callLabel: "Call the council",
  generalLabel: "General enquiries",
  adminLabel: "Administrative enquiries",
  hoursLabel: "Office hours",
  visitHeading: "Visit us in person",
  visitName: "Ikorodu North LCDA",
  visitNote: "Call ahead to confirm availability and any documents you need.",
  visitClosed: "Closed on weekends and public holidays",
  visitCallPrefix: "Call:",
  formEyebrow: "Message desk",
  formHeading: "How can we help?",
  formIntro: "Tell us briefly about your enquiry. Fields marked * are required.",
  nameLabel: "Full name *",
  namePlaceholder: "Your full name",
  emailLabel: "Email address *",
  emailPlaceholder: "you@example.com",
  phoneLabel: "Phone number",
  wardLabel: "Ward or community",
  optionalPlaceholder: "Optional",
  topicLabel: "Enquiry topic *",
  topicPlaceholder: "Select a topic",
  messageLabel: "Message *",
  messagePlaceholder: "Tell us how we can help. If you're reporting a concern, include the street or landmark.",
  privacyNote: "Please don't include passwords, bank details or sensitive personal documents.",
  consentText: "I agree to the council using my details to respond to this enquiry. Read our",
  privacyLink: "privacy policy",
  submitLabel: "Send message",
}

export const suggestCopyDefaults = {
  howTitle: "How it works",
  tipsEyebrow: "Tips",
  tipsTitle: "What makes a strong suggestion",
  helpEyebrow: "Need help?",
  formEyebrow: "Suggestion form",
  formHeading: "Tell us about the project",
  formIntro: "Fields marked * are required.",
  nameLabel: "Full name *",
  phoneLabel: "Phone number *",
  emailLabel: "Email address (optional)",
  wardLabel: "Ward or community *",
  categoryLabel: "Project category *",
  titleLabel: "Project title *",
  locationLabel: "Location or landmark *",
  descriptionLabel: "Project description *",
  beneficiariesLabel: "Who benefits?",
  photosLabel: "Photos (optional)",
  submitLabel: "Submit suggestion",
}

export const wardCopyDefaults = {
  back: "All communities",
  pill: "Communities of Ikorodu North",
  overviewEyebrow: "Community overview",
  facilitiesTitle: "Local facilities & infrastructure",
  projectsTitle: "Projects in this ward",
  projectsDescription: "Project details and statuses from the published community record.",
  projectsCta: "Explore all council projects",
  projectCta: "View project details",
  newsEyebrow: "News & local initiatives",
  newsEmptyTitle: "More local updates to come",
  newsEmptyDescription: "Ward-specific stories will appear here as they are published. Visit the news page for council-wide announcements.",
  newsCta: "View council news",
  storyCta: "Read the story",
  concernDescription: "Tell the council about an issue in your neighbourhood or share an idea for your community.",
  concernCta: "Contact the council",
}

export const revenueCopyDefaults = {
  actionsHeading: "What would you like to do?",
  continueLabel: "Continue →",
  featureSecureTitle: "Secure payments",
  featureSecureDescription: "Bank-grade checkout, powered by Paystack.",
  featureReceiptTitle: "Instant receipts",
  featureReceiptDescription: "An SMS receipt the moment your payment clears.",
  featureAlwaysTitle: "Always available",
  featureAlwaysDescription: "Pay anytime, from any phone or computer.",
  stepsEyebrow: "HOW IT WORKS",
  stepsHeading: "Four simple steps",
  helpEyebrow: "NEED HELP?",
  helpHeading: "Where to find your notice number",
  noticeTitle: "Demand notice number",
  noticeDescription: "Printed at the top right of your notice. Use it to pay that bill.",
  rinTitle: "RIN (Revenue Identification Number)",
  rinDescription: "Printed under your name and address. Use it to see all your bills.",
  faqHeading: "Frequently asked questions",
  officeEyebrow: "REVENUE OFFICE",
  officeHeading: "Need help with a payment?",
  officeDescription: "Visit or contact the Ikorodu North LCDA Revenue Office for help with notices, RINs and receipts.",
  addressLabel: "ADDRESS",
  phoneLabel: "PHONE",
  emailLabel: "EMAIL",
  hoursLabel: "OFFICE HOURS",
  officeAddress: "Council Secretariat, Isiu Town, Ikorodu–Shagamu Road, Ikorodu 104101, Lagos State",
  officePhone: "+234 816 544 2373",
  officeHours: "8:00 AM - 4:00 PM",
}

export const seoCopyDefaults = {
  siteName: "Ikorodu North LCDA",
  siteLegalName: "Ikorodu North Local Council Development Area",
  siteDescription:
    "Official digital home of Ikorodu North Local Council Development Area. News, projects, services and the five wards of the council in Lagos State.",
}

export function isLegacyFooterExplore(links: LinkDefault[]) {
  return (
    links.some((link) => link.href === "/government/executive-council") &&
    !links.some((link) => link.href === "/gallery")
  )
}
