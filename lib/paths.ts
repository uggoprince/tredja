// Central source of truth for every route in the app. Import `paths` from
// here instead of hand-writing path strings/template literals at call sites.

export const paths = {
  home: () => '/',
  signup: () => '/signup',
  invite: (token: string) => `/invite/${token}`,

  // Org-less admin entry point — lets a returning user type their org slug
  // and get forwarded to that org's login.
  adminOrgPicker: () => '/admin',

  // Org-scoped portal
  org: (slug: string) => `/${slug}`,
  orgDuesAnchor: (slug: string) => `/${slug}#dues`,
  orgDuesYear: (slug: string, year: number | string) => `/${slug}/dues/${year}`,
  orgProjects: (slug: string) => `/${slug}/projects`,
  orgProject: (slug: string, id: string) => `/${slug}/projects/${id}`,
  orgYears: (slug: string) => `/${slug}/years`,
  orgYear: (slug: string, year: number | string) => `/${slug}/years/${year}`,

  // Org-scoped admin
  orgAdmin: (slug: string) => `/${slug}/admin`,
  orgAdminLogin: (slug: string) => `/${slug}/admin/login`,
};
