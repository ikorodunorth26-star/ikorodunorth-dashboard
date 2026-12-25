export type ResponsibilityDefault = {
  title: string
  description: string
}

export type RelatedLinkDefault = {
  href: string
  title: string
  description: string
}

export type OverviewDefault = {
  eyebrow: string
  heading: string
  description: string
  responsibilities: ResponsibilityDefault[]
}

export type DirectoryDefault = {
  title: string
  description: string
}

export type RelatedDefault = {
  title: string
  links: RelatedLinkDefault[]
}

export type OfficeDefault = {
  heading: string
  introduction: string
  briefLabel: string
  statement: string
  paragraphs: string[]
  email: string
  phone: string
  profileLabel: string
}

export const executivePageDefaults = {
  label: "Leadership",
  title: "Executive Council",
  description:
    "Meet the executive leadership guiding policy, coordinating council services and working for the people of Ikorodu North.",
  office: {
    heading: "Office of the Executive Chairman",
    introduction:
      "After eight years as Vice Chairman, Mayor Ameen Apanisile now leads the New Deal from the secretariat at Isiu.",
    briefLabel: "Chairman’s Brief",
    statement: "We are delivering\nnot just projects, but impact.",
    paragraphs: [
      "A town planner, he was elected Executive Chairman in July 2025 to give Ikorodu North a New Deal in roads, care, schools and open government.",
      "His first hundred days renewed care at Odo-Nla, backed traders and young people through Iranlowo Owo Apa, and linked Apeka with Agbala.",
    ],
    email: "chairman@ikorodunorthlcda.lg.gov.ng",
    phone: "+234 816 544 2373",
    profileLabel: "View profile",
  } satisfies OfficeDefault,
  directory: {
    title: "Meet your council.",
    description:
      "Meet the leaders supporting executive coordination and the day-to-day work of the council.",
  } satisfies DirectoryDefault,
  related: {
    title: "More about your local government",
    links: [
      {
        href: "/government/management-team",
        title: "Management Team",
        description: "Get to know the team behind council administration.",
      },
      {
        href: "/government/nulge-exco",
        title: "NULGE Exco",
        description:
          "Meet the staff union executives representing local government employees.",
      },
      {
        href: "/government/departments",
        title: "Departments",
        description: "Find the office responsible for the services you need.",
      },
    ],
  } satisfies RelatedDefault,
}

export const legislativePageDefaults = {
  label: "Representative Arm",
  title: "Legislative House",
  description:
    "Connecting the priorities of our communities with local lawmaking, oversight and accountable government in Ikorodu North.",
  overview: {
    eyebrow: "Civic Mandate",
    heading: "Chamber overview",
    description:
      "The Legislative House brings community priorities into council deliberations. Councillors represent residents, review local policies and provide oversight of the work of the council.",
    responsibilities: [
      {
        title: "Representation",
        description:
          "Bringing the needs and concerns of residents into council discussions.",
      },
      {
        title: "Local lawmaking",
        description:
          "Deliberating on local policies and bye-laws that shape community life.",
      },
      {
        title: "Public oversight",
        description:
          "Scrutinising council activities and supporting accountable public service.",
      },
    ],
  } satisfies OverviewDefault,
  directory: {
    title: "Meet your representatives.",
    description:
      "Find the people representing your community in the Legislative House.",
  } satisfies DirectoryDefault,
}

export const managementPageDefaults = {
  label: "Administration",
  title: "Management Team",
  description:
    "Meet the officers who run day-to-day administration and coordinate the council’s departments.",
  overview: {
    eyebrow: "Administrative arm",
    heading: "Council administration",
    description:
      "The administrative arm is led by the Council Manager. It coordinates the departments that deliver services across Ikorodu North, including administration, works, budget, agriculture, environment, health, education and area offices.",
    responsibilities: [
      {
        title: "Council management",
        description:
          "The Council Manager coordinates departments and the day-to-day work of the secretariat at Isiu.",
      },
      {
        title: "Public finance",
        description:
          "The Council Treasurer keeps revenue, budgets, payroll and spending on record.",
      },
      {
        title: "Department desks",
        description:
          "Heads of department run works and infrastructure, primary health, education and library services, environmental health, budget and planning, agriculture, tourism and heritage, legal services, public affairs and information and communication technology.",
      },
      {
        title: "Area offices",
        description:
          "Area officers keep council administration present in communities such as Agbede and Isiu, supporting local service delivery.",
      },
    ],
  } satisfies OverviewDefault,
  directory: {
    title: "Meet the management team.",
    description:
      "The officers who keep administration moving from the secretariat at Isiu.",
  } satisfies DirectoryDefault,
  related: {
    title: "More about your local government",
    links: [
      {
        href: "/government/executive-council",
        title: "Executive Council",
        description: "Meet the executive leadership guiding policy and council services.",
      },
      {
        href: "/government/nulge-exco",
        title: "NULGE Exco",
        description:
          "Meet the staff union executives representing local government employees.",
      },
      {
        href: "/government/departments",
        title: "Departments",
        description: "Find the office responsible for the services you need.",
      },
    ],
  } satisfies RelatedDefault,
}

export const nulgePageDefaults = {
  label: "Workforce",
  title: "IKORODU NORTH NULGE EXCO",
  description:
    "Meet the Nigeria Union of Local Government Employees executives representing staff across Ikorodu North LCDA.",
  overview: {
    eyebrow: "Staff union leadership",
    heading: "NULGE executives",
    description:
      "NULGE is the Nigeria Union of Local Government Employees. These officers speak for the workforce, support staff welfare, and work with council leadership on labour and service matters across the LCDA.",
    responsibilities: [
      {
        title: "Staff representation",
        description:
          "The executive committee represents local government employees in dialogue with council management and public institutions.",
      },
      {
        title: "Welfare and solidarity",
        description:
          "Officers coordinate welfare concerns, youth and women leadership, and peer support across departments and area offices.",
      },
      {
        title: "Service desks",
        description:
          "Budget, environment, education, agriculture, health and AHR representatives keep department staff connected to the union.",
      },
    ],
  } satisfies OverviewDefault,
  directory: {
    title: "Meet the NULGE Exco.",
    description:
      "The elected and appointed officers serving Ikorodu North NULGE for this term.",
  } satisfies DirectoryDefault,
  related: {
    title: "More about your local government",
    links: [
      {
        href: "/government/management-team",
        title: "Management Team",
        description:
          "Meet the officers who run day-to-day administration at the secretariat.",
      },
      {
        href: "/government/executive-council",
        title: "Executive Council",
        description:
          "Meet the executive leadership guiding policy and council services.",
      },
      {
        href: "/government/departments",
        title: "Departments",
        description: "Find the office responsible for the services you need.",
      },
    ],
  } satisfies RelatedDefault,
}

export const newsPageDefaults = {
  label: "Public Record",
  title: "News & Updates",
  description:
    "Official announcements, project updates and community programmes from your Local Council Development Area.",
}

export const projectsPageDefaults = {
  label: "Community Projects",
  title: "Projects",
  description:
    "A record of council projects across Ikorodu North: infrastructure, health, education and water, with their current status.",
}
