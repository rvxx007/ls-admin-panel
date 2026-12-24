export const COMPANY_NAMES: Record<string, string> = {
  'advertisingsaga.com': 'Advertising Saga',
  'appynitty.com': 'Appynitty',
  'auralis.ai': 'Auralis AI',
  'axiever.com': 'Axiever',
  'aximdigitech.com': 'Axim Digitech',
  'bigdropsmarketing.com': 'Big Drops Marketing',
  'cetizionverifica.com': 'Cetizion Verifica',
  'com1uk.com': 'Com1 UK',
  'confidencegroup.co': 'Confidence Group',
  'datafortune.com': 'DataFortune',
  'designxdigital.in': 'DesignX Digital',
  'dhaninfo.biz': 'Dhan Info',
  'double-m.co': 'Double M',
  'easternenterprise.com': 'Eastern Enterprise',
  'fluper.com': 'Fluper',
  'globaledu.net.in': 'Global Edu',
  'immverse.ai': 'Immverse AI',
  'iwsindia.com': 'IWS India',
  'logiquad.com': 'Logiquad',
  'magellanrg.com': 'Magellan RG',
  'mahasuryagroup.com': 'Mahasurya Group',
  'markablesolutions.com': 'Markable Solutions',
  'maxsourceworld.com': 'Max Source World',
  'myhtptech.com': 'HTP Tech',
  'oneskyoffshore.com': 'Onesky Offshore',
  'rankfastdigital.com': 'Rankfast Digital',
  'sciatiusresearch.com': 'Sciatius Research',
  'shribalajiglobal.com': 'Shri Balaji Global',
  'spectrumconsultants.com': 'Spectrum Consultants',
  'tbrc.info': 'TBRC',
  'tgcc.ae': 'TGC Consulting',
  'theacademicinsights.com': 'The Academic Insights',
  'tlminsidesales.com': 'TLM Inside Sales',
  'zidalmedia.net': 'Zidal Media',
  'leadfliermedia.com': 'LeadFlier Media',
};

export function companyFromEmail(text: string): string {
  const s = text.trim();
  const m = s.match(/@([\w.-]+)/);
  if (!m?.[1]) return s;
  const dom = m[1].toLowerCase();
  const mapped = COMPANY_NAMES[dom];
  if (mapped) return mapped;
  if (/^(gmail|yahoo|outlook|hotmail|rediffmail)\./.test(dom)) return s;
  const base = dom.split('.')[0] ?? dom;
  return base.charAt(0).toUpperCase() + base.slice(1);
}
