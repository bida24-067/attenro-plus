export interface SchoolBranding {
  slug: string;
  name: string;
  shortName: string;
  motto: string;
  campus: string;
  primaryColor: string;
  primaryDarkColor: string;
  accentColor: string;
  accentSoftColor: string;
  formsLabel: string;
  frameworkLabel: string;
  crestType: 'gis' | 'attenro';
}

export const SCHOOL_BRANDINGS: Record<string, SchoolBranding> = {
  gis: {
    slug: 'gis',
    name: 'Gaborone International School',
    shortName: 'GIS',
    motto: 'From Legacy to Leadership — Leading Private Education in Botswana',
    campus: 'Plot No. 37224, Block 8, Gaborone',
    primaryColor: '#0F2557',
    primaryDarkColor: '#091738',
    accentColor: '#FABC03',
    accentSoftColor: '#FEF6D8',
    formsLabel: 'Form 1 – Form 4',
    frameworkLabel: 'Cambridge IGCSE',
    crestType: 'gis',
  },
  default: {
    slug: 'default',
    name: 'Attenro+ Demo Academy',
    shortName: 'Attenro+',
    motto: 'Attendance & School Operations',
    campus: 'CBD, Gaborone',
    primaryColor: '#1E293B',
    primaryDarkColor: '#0F172A',
    accentColor: '#E22D35',
    accentSoftColor: '#FDECEC',
    formsLabel: 'Form 1 – Form 4',
    frameworkLabel: 'Multi-Framework',
    crestType: 'attenro',
  },
};

export function getSchoolBranding(slug?: string | null): SchoolBranding {
  if (slug && SCHOOL_BRANDINGS[slug]) {
    return SCHOOL_BRANDINGS[slug];
  }
  return SCHOOL_BRANDINGS.gis;
}

export const ROLE_ROUTES: Record<string, string> = {
  admin: '/admin',
  coordinator: '/admin',
  teacher: '/teacher',
  student: '/student',
  parent: '/parent',
};
