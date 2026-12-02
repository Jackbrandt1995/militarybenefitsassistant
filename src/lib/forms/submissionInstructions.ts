/**
 * Submission instructions for every VA form.
 * Used by the complete page to power both the "I'll submit myself" and
 * "MBA files for me" flows.
 */

export interface RPO {
  /** Name line exactly as the forms print it above the PO box. */
  name: string;
  /** Region heading printed on the forms. */
  region: 'Eastern Region' | 'Western Region';
  city: string;
  address: string;
  /** Two-letter state and territory codes this office serves. */
  states: string[];
  /** Non-state areas printed on the forms' lists (shown in the "Serves" line). */
  otherAreas: string[];
  /** Extra selector codes that route to this office (foreign schools, APO/FPO). */
  routeCodes: string[];
}

/**
 * VA Regional Processing Offices for education benefits.
 *
 * Source of truth: the "where to mail" tables printed on the VA education forms
 * (22-1990, 22-1990e, 22-1990t, 22-1995, 22-0803, 22-0810, 22-5281, 22-5490,
 * 22-5495), read from the PDFs in public/forms. They all print the same two
 * regions, the same PO boxes and the same state lists. No form lists a St. Louis
 * or Atlanta office. The PDFs VA hosts today (checked December 2, 2026) for the
 * 22-1990, 22-1990e, 22-1990t, 22-0803, 22-0810 and 22-5490 print the same two
 * offices. VA no longer hosts the 22-1995, 22-5495 or 22-5281 (the PDF URLs
 * return 404 and the form pages redirect), so for those three the PDFs in
 * public/forms are the only source; their guides carry a caution.
 * Two tables are shorter than the rest: 22-5495 omits the Philippines (handled
 * with unlistedLocations on that guide), and the DEC 2021 22-1990t in
 * public/forms omits American Samoa and the Mariana Islands (VA's JAN 2025
 * 22-1990t lists them under Western, so they route there).
 *
 * WHICH FORMS USE THIS TABLE: only those for which VA.gov does not publish its
 * own mailing address. Precedence rule (see SUBMISSION_GUIDES): where a current
 * VA.gov benefit page names a mailing address for a form, the guide uses that
 * address (officeType 'fixed-address'); otherwise it follows this table. VA.gov
 * is not unanimous: its generic per-form pages (va.gov/forms/22-xxxx) say to
 * mail "to the address listed on the form". The benefit pages are newer and
 * more specific, so they win, and each note tells the reader what the form shows.
 */
export const EDUCATION_RPOS: RPO[] = [
  {
    name: 'VA Regional Office',
    region: 'Eastern Region',
    city: 'Buffalo, NY',
    address: 'P.O. Box 4616\nBuffalo, NY 14240-4616',
    states: [
      'CO', 'CT', 'DC', 'DE', 'IA', 'IL', 'IN', 'KS', 'KY', 'MA',
      'MD', 'ME', 'MI', 'MN', 'MO', 'MT', 'NC', 'ND', 'NE', 'NH',
      'NJ', 'NY', 'OH', 'PA', 'RI', 'SD', 'TN', 'VA', 'VT', 'WI',
      'WV', 'WY',
      'VI', // printed as "US VIRGIN ISLANDS"
    ],
    otherAreas: ['APO/FPO AA', 'foreign schools'],
    routeCodes: ['__FOREIGN__', '__APO_AA__'],
  },
  {
    name: 'VA Regional Office',
    region: 'Western Region',
    city: 'Muskogee, OK',
    address: 'P.O. Box 8888\nMuskogee, OK 74402-8888',
    states: [
      'AK', 'AL', 'AR', 'AZ', 'CA', 'FL', 'GA', 'HI', 'ID', 'LA',
      'MS', 'NM', 'NV', 'OK', 'OR', 'PR', 'SC', 'TX', 'UT', 'WA',
      'GU', 'AS', 'MP', // printed as "GUAM", "AMERICAN SAMOA", "MARIANA ISLANDS"
    ],
    otherAreas: ['APO/FPO AP', 'Philippines'],
    routeCodes: ['__PH__', '__APO_AP__'],
  },
];

/**
 * Selector entries beyond the 50 states and DC. Values resolve through
 * getRpoForState. APO/FPO AE and "I live outside the U.S." are offered but
 * deliberately resolve to no office: the forms' tables do not list them (the
 * tables cover foreign SCHOOLS, not foreign residents), so the UI tells the
 * veteran to call VA instead of guessing an address.
 */
export const EXTRA_MAILING_LOCATIONS: { value: string; label: string }[] = [
  { value: 'PR', label: 'Puerto Rico' },
  { value: 'VI', label: 'U.S. Virgin Islands' },
  { value: 'GU', label: 'Guam' },
  { value: 'AS', label: 'American Samoa' },
  { value: 'MP', label: 'Northern Mariana Islands' },
  { value: '__PH__', label: 'Philippines' },
  { value: '__FOREIGN__', label: 'School outside the U.S. (not in the Philippines)' },
  { value: '__APO_AA__', label: 'APO/FPO AA (Armed Forces Americas)' },
  { value: '__APO_AP__', label: 'APO/FPO AP (Armed Forces Pacific)' },
  { value: '__APO_AE__', label: 'APO/FPO AE (Armed Forces Europe)' },
  { value: '__OTHER__', label: 'I live outside the U.S., or my location is not listed' },
];

/** VA education call center, printed on the forms as 1-888-GI-BILL-1. */
export const GI_BILL_HOTLINE = '1-888-442-4551';

/**
 * Printed on VA Form 22-5490 (JAN 2024 and JAN 2025 editions) for callers outside
 * the United States: not toll-free, 7 a.m. to 6 p.m. Central, Monday to Friday.
 */
export const GI_BILL_HOTLINE_INTL = '+1-918-781-5678';

/**
 * VA's Claims Intake Center, exactly as VA.gov prints it for mailing the
 * 22-1990 (how-to-apply page), 22-5490 (DEA and Fry Scholarship pages), 22-0803
 * (licensing and certification tests page), 22-0810 (national tests page) and
 * 22-8691 (work-study page). All checked December 2, 2026.
 */
export const CLAIMS_INTAKE_CENTER = {
  name: 'Department of Veterans Affairs',
  address: 'Claims Intake Center\nPO Box 5215\nJanesville, WI 53547',
} as const;

export function getRpoForState(state: string): RPO | null {
  if (!state) return null;
  const code = state.startsWith('__') ? state : state.toUpperCase();
  return EDUCATION_RPOS.find(rpo => rpo.states.includes(code) || rpo.routeCodes.includes(code)) ?? null;
}

export type OfficeType =
  | 'rpo'              // mail to VA Regional Processing Office (education)
  | 'rpo-with-school'  // mail to RPO, but school must also certify separately
  | 'through-school'   // do NOT mail — give directly to school
  | 'regional-office'  // mail/deliver to nearest VA Regional Office (non-education)
  | 'fixed-address';   // one address for everyone, taken from VA.gov (22-1990, 22-5490, 22-0803, 22-0810, 22-8691)

export interface SubmissionGuide {
  officeType: OfficeType;
  /** Items the user must include with the mailed package */
  whatToInclude: string[];
  /** General note shown below the mailing address */
  moreInfo?: string;
  /** Specific note about involving a school certifying official */
  schoolNote?: string;
  /** Expected turnaround after VA receives the form */
  timeline?: string;
  /**
   * Shown above the submit options when there is a reason to check with VA
   * before mailing at all (for example, VA no longer hosts the form).
   */
  caution?: string;
  /** For officeType 'fixed-address': the single address everyone mails to. */
  fixedAddress?: { name: string; address: string; note?: string };
  /**
   * For 'rpo' / 'rpo-with-school': which state picks the regional office, as the
   * form itself instructs. 'school' = the school's physical address (home address
   * only when no school has been chosen yet); 'new-school' = same rule on the
   * change-of-program forms, which also collect the OLD school, so the label
   * must name the school the applicant is moving to; 'home' = the applicant's
   * own state.
   */
  stateBasis?: 'school' | 'new-school' | 'home';
  /**
   * Selector values this form's printed office table leaves out. Choosing one
   * shows the call-VA note instead of an address borrowed from other forms.
   */
  unlistedLocations?: string[];
}

export const SUBMISSION_GUIDES: Record<string, SubmissionGuide> = {
  'va-22-1990': {
    // VA.gov "How to apply for the GI Bill and related benefits" (updated Nov 5,
    // 2026) gives this ONE mailing address for the 22-1990, for Chapter 33, 30 and
    // 1606 only. The form VA hosts (JUN 2024, the same edition as public/forms)
    // still prints the Buffalo/Muskogee table, and VA.gov's generic page for the
    // form says to use the address on the form. Both are VA-published; this guide
    // follows the newer benefit page. VEAP (Chapter 32) is not covered by it.
    officeType: 'fixed-address',
    fixedAddress: {
      ...CLAIMS_INTAKE_CENTER,
      note: 'Applying for VEAP (Chapter 32)? VA.gov lists this address only for the Post-9/11 GI Bill and the Montgomery GI Bill, so call 1-888-442-4551 and ask where to mail VA Form 22-1990 before you send it. For everyone else: this is the address on VA.gov\'s how-to-apply page for mailing VA Form 22-1990 (checked December 2026). The instruction pages on the form still show offices in Buffalo and Muskogee. Use the address above.',
    },
    whatToInclude: [
      'Signed VA Form 22-1990 (this download)',
      'DD-214 or NGB-22 — one per period of active duty service, if you have been discharged',
      'DD Form 2384 Notice of Basic Eligibility (NOBE) — Chapter 1606 / MGIB Selected Reserve applicants only',
      'Kicker contract showing dollar amount and effective date — only if claiming a kicker supplement',
      'Voided check or bank deposit slip — only if enrolling in direct deposit',
    ],
    timeline: 'Allow 30 days for processing. VA will mail your Certificate of Eligibility once approved.',
    moreInfo:
      'After VA approves your application, your school must separately submit a VA enrollment certification (VA Form 22-1999) before your payments begin. Contact your school\'s Veterans Services Office to start that process immediately.',
  },

  'va-22-1990e': {
    officeType: 'rpo',
    stateBasis: 'school',
    whatToInclude: [
      'Signed VA Form 22-1990e (this download)',
      'Voided check or bank deposit slip — only if enrolling in direct deposit',
    ],
    timeline: 'Allow 30 days. VA verifies the service member\'s transfer approval directly with DoD — you do not need to submit proof of the transfer.',
    moreInfo:
      'Where you mail this form depends on the school. In the address step below, select the state where the school is physically located. If no school has been picked yet, select the state where you live.',
  },

  'va-22-1990t': {
    officeType: 'rpo',
    stateBasis: 'home',
    whatToInclude: [
      'VA Form 22-1990t bearing all required signatures (yours, your tutor\'s, your school certifying official\'s, and your course instructor\'s if Post-9/11)',
      'No additional attachments required',
    ],
    timeline:
      'Submit as soon as possible after tutoring ends. VA will not reimburse tutoring received more than one year before VA receives your claim.',
    schoolNote:
      'The form must be completed in this exact order before mailing:\n\n' +
      '  1. You sign the form first (already done — this download).\n' +
      '  2. Tutor signs and dates Items 14A and 14B, and certifies they are not a close relative.\n' +
      '  3. Your school\'s VA Certifying Official completes Items 15–16 and signs Items 17A–17B.\n' +
      '  4. Post-9/11 GI Bill only — your course instructor signs Item 18A and completes Item 18B.\n\n' +
      'To find your school\'s VA Certifying Official, visit your school\'s Veterans Services Office or call the financial aid office and ask for the "SCO" (School Certifying Official). A directory of VA-approved schools is available at benefits.va.gov/gibill/.',
  },

  'va-22-1995': {
    // Checked December 2, 2026: the PDF URL returns 404 and va.gov/forms/22-1995
    // redirects to "Change your GI Bill benefits", which never mentions this form.
    caution: 'As of December 2026, VA.gov no longer offers VA Form 22-1995 for download. Before you mail it, call 1-888-442-4551 to confirm VA still accepts this form and where to send it.',
    officeType: 'rpo-with-school',
    stateBasis: 'new-school',
    whatToInclude: [
      'Signed VA Form 22-1995 (this download)',
      'DD-214 (Member 4 Copy) for any active duty periods not previously reported to VA — if applicable',
      'Military orders for any involuntary call-up periods — if applicable',
      'Voided check or deposit slip — only if updating your direct deposit information',
    ],
    timeline: 'Allow 30 days for processing.',
    schoolNote:
      'Also notify your new school\'s Veterans Services Office about this change. Your new school must submit an updated enrollment certification to VA before your benefit payments resume at the new institution.',
  },

  'va-22-1999c': {
    officeType: 'through-school',
    whatToInclude: [
      'Signed VA Form 22-1999c (this download) — must be signed on or after the 7th calendar day from your enrollment agreement date',
    ],
    timeline: 'Return to your school promptly. Your school then submits to VA.',
    schoolNote:
      'Do NOT mail this form directly to VA — it goes through your school.\n\n' +
      '  • Give Copy 1 and Copy 2 to your school\'s VA Certifying Official.\n' +
      '  • Your school submits Copy 1 together with VA Form 22-1999 directly to VA.\n' +
      '  • Keep Copy 3 for your own records.\n\n' +
      'To find your school\'s VA Certifying Official, contact your school\'s Veterans Services Office or financial aid department and ask for the "School Certifying Official (SCO)." A directory of VA-approved schools is at benefits.va.gov/gibill/.',
  },

  'va-22-0803': {
    // VA.gov licensing and certification tests page (updated Oct 23, 2026).
    officeType: 'fixed-address',
    fixedAddress: {
      ...CLAIMS_INTAKE_CENTER,
      note: 'This is the address on VA.gov\'s licensing and certification tests page for mailing VA Form 22-0803 (checked December 2026). The form itself still shows offices in Buffalo and Muskogee. Use the address above. If you would like to confirm first, call 1-888-442-4551.',
    },
    whatToInclude: [
      'Signed VA Form 22-0803 (this download)',
      'Copy of your test results — or a copy of the license/certification itself if you already hold it',
      'Receipt showing proof of payment of the test fee',
    ],
    timeline: 'Allow 60 days for reimbursement processing.',
    moreInfo:
      'Submit one VA Form 22-0803 per test. If you are claiming reimbursement for multiple tests, use a separate form for each one.',
  },

  'va-22-0810': {
    // VA.gov national tests page (updated Oct 23, 2026).
    officeType: 'fixed-address',
    fixedAddress: {
      ...CLAIMS_INTAKE_CENTER,
      note: 'This is the address on VA.gov\'s national tests page for mailing VA Form 22-0810 (checked December 2026). The form itself still shows offices in Buffalo and Muskogee. Use the address above. If you would like to confirm first, call 1-888-442-4551.',
    },
    whatToInclude: [
      'Signed VA Form 22-0810 (this download)',
      'Copy of your national exam results',
      'Copy of your exam receipt showing proof of payment',
    ],
    timeline: 'Allow 60 days for reimbursement processing.',
    moreInfo:
      'Submit one VA Form 22-0810 per national exam. Attach a separate form for each exam you are claiming.',
  },

  'va-22-5281': {
    // Checked December 2, 2026: the PDF URL returns 404, va.gov/forms/22-5281
    // redirects to the forms search page, and VA.gov's VEAP page is gone.
    caution: 'As of December 2026, VA.gov no longer offers VA Form 22-5281 for download. Before you mail it, call 1-888-442-4551 to confirm VA still accepts this form and where to send it.',
    officeType: 'rpo',
    stateBasis: 'home',
    whatToInclude: [
      'Signed VA Form 22-5281 (this download)',
      'Notarized form — required only if you have already separated from service (a Notary Public or VA official must certify your signature in person)',
    ],
    timeline: 'Allow 60 days for refund processing.',
    moreInfo:
      'If you are still on active duty, no notarization is required. If separated, most banks, UPS stores, and public libraries offer free or low-cost notary services.',
  },

  'va-22-5490': {
    // VA.gov's DEA page and Fry Scholarship page (both updated Nov 17, 2026) give
    // this address for the 22-5490. VA.gov's general how-to-apply page (Nov 5,
    // 2026) and its generic page for the form say to use the regional office on
    // the form. The two program pages are the more specific and more recent.
    officeType: 'fixed-address',
    fixedAddress: {
      ...CLAIMS_INTAKE_CENTER,
      note: 'This is the address on VA.gov\'s DEA (Chapter 35) and Fry Scholarship pages for mailing VA Form 22-5490 (checked December 2026). The form itself still shows offices in Buffalo and Muskogee. Use the address above. If you would like to confirm first, call 1-888-442-4551.',
    },
    whatToInclude: [
      'Signed VA Form 22-5490 (this download)',
      'Proof of relationship to the qualifying veteran — birth certificate, marriage certificate, or adoption papers',
      'VA disability rating decision letter showing permanent and total (P&T) service-connected disability — if claiming based on a living veteran\'s disability',
      'Death certificate and/or military line-of-duty determination — if the veteran or service member is deceased',
      'Veteran\'s DD-214 — if not already on file with VA',
    ],
    timeline: 'Allow 30 days for processing.',
    moreInfo:
      'If you have chosen a school, tell its certifying official that you applied for VA education benefits.',
  },

  'va-22-5495': {
    // Checked December 2, 2026: the PDF URL returns 404 and va.gov/forms/22-5495
    // redirects to "Change your GI Bill benefits", which never mentions this form.
    caution: 'As of December 2026, VA.gov no longer offers VA Form 22-5495 for download. Before you mail it, call 1-888-442-4551 to confirm VA still accepts this form and where to send it.',
    officeType: 'rpo-with-school',
    stateBasis: 'new-school',
    unlistedLocations: ['__PH__'], // this form's Western list omits the Philippines
    whatToInclude: [
      'Signed VA Form 22-5495 (this download)',
      'Voided check or deposit slip — only if updating direct deposit information',
    ],
    timeline: 'Allow 30 days for processing.',
    schoolNote:
      'Also contact your new school\'s Veterans Services Office. Your new school must submit an updated enrollment certification to VA before payments resume.',
  },

  'va-22-8691': {
    // VA.gov work-study page (updated Oct 23, 2026). The form itself prints the
    // Muskogee VA Regional Processing Office for every applicant.
    officeType: 'fixed-address',
    fixedAddress: {
      ...CLAIMS_INTAKE_CENTER,
      note: 'This is the address on VA.gov\'s work-study page for mailing VA Form 22-8691 (checked December 2026). The form itself still shows a Muskogee address. Use the address above. If you would like to confirm first, call 1-888-442-4551.',
    },
    whatToInclude: [
      'Signed VA Form 22-8691 (this download)',
      'Additional work history details — if more space was needed for Item 12',
      'Additional qualifications details — if more space was needed for Item 14',
    ],
    moreInfo:
      'Questions about the work-study program? Call VA at 1-888-GI-BILL-1 (1-888-442-4551).',
  },

  'va-28-1900': {
    officeType: 'regional-office',
    whatToInclude: [
      'Signed VA Form 28-1900 (this download)',
      'DD-214 — Certificate of Release or Discharge from Active Duty (if not already on file with VA)',
      'VA service-connected disability rating decision letter (if not already on file with VA)',
    ],
    timeline:
      'Allow 30 days after VA receives your application. A Vocational Rehabilitation Counselor (VRC) will contact you to schedule an initial orientation appointment.',
    moreInfo:
      'VR&E applications go to your nearest VA Regional Office — not an education RPO.\n\n' +
      'To find the mailing address for your nearest VA Regional Office:\n' +
      '  • Call VA at 1-800-827-1000 and ask for your Regional Office mailing address\n' +
      '  • Or visit your nearest VA Regional Office in person — no appointment needed to drop off paperwork\n' +
      '  • VA Regional Offices are located in most major cities; check your local government pages or call first to confirm hours',
  },

  'va-vre-package': {
    officeType: 'regional-office',
    whatToInclude: [
      'Signed VA Form 28-1900 (the FIRST 3 pages of this download). Do not mail the Rehabilitation Needs Inventory pages: see the note below.',
      'DD-214, Certificate of Release or Discharge from Active Duty (if not already on file with VA)',
      'VA service-connected disability rating decision letter (if not already on file with VA)',
    ],
    timeline:
      'Allow 30 days after VA receives your application. A Vocational Rehabilitation Counselor (VRC) will contact you to schedule an initial orientation appointment.',
    moreInfo:
      'Your download contains BOTH forms in one PDF: pages 1-3 are VA Form 28-1900 (your application), followed by VA Form 28-1902w (the Rehabilitation Needs Inventory), then any documents you uploaded.\n\n' +
      'Submit only the 28-1900 to VA. It goes to your nearest VA Regional Office, not an education RPO (you can also apply online at va.gov).\n' +
      '  • Call VA at 1-800-827-1000 and ask for your Regional Office mailing address\n' +
      '  • Or visit your nearest VA Regional Office in person: no appointment needed to drop off paperwork\n\n' +
      'Keep the 28-1902w pages. They are NOT mailed with the application: bring the printed inventory, plus your resume, military records, and any transcripts, certifications, or licenses, to the initial evaluation appointment your VRC schedules. If your VRC asks you to send it ahead of time, follow their instructions.',
  },

  'va-28-1902w': {
    officeType: 'regional-office',
    whatToInclude: [
      'Completed VA Form 28-1902w (this download)',
      'Your resume, if you chose to provide one (covers Items 1-9)',
      'DD-214 or other military records, if not already on file with VA (covers Items 10-13)',
      'Academic transcripts, certifications, and/or licenses, if you chose to provide them (covers Items 16-18)',
    ],
    timeline:
      'Your Vocational Rehabilitation Counselor (VRC) reviews this form with you during the comprehensive initial evaluation and uses it to make your Chapter 31 entitlement determination.',
    moreInfo:
      'This form is normally brought to (or completed with) your Vocational Rehabilitation Counselor at your VR&E initial evaluation appointment. It is not mailed on its own.\n\n' +
      '  • Bring the printed form and your supporting documents to the appointment your VRC scheduled after your VA Form 28-1900 application\n' +
      '  • If your VRC asked you to send it ahead of time, follow their instructions (secure message, upload, or mail to your VA Regional Office)\n' +
      '  • If you have not been contacted for an initial evaluation yet, call VA at 1-800-827-1000 to check the status of your VR&E application',
  },
};

/** US states for the state-selector dropdown */
export const US_STATES: { abbr: string; name: string }[] = [
  { abbr: 'AL', name: 'Alabama' }, { abbr: 'AK', name: 'Alaska' },
  { abbr: 'AZ', name: 'Arizona' }, { abbr: 'AR', name: 'Arkansas' },
  { abbr: 'CA', name: 'California' }, { abbr: 'CO', name: 'Colorado' },
  { abbr: 'CT', name: 'Connecticut' }, { abbr: 'DC', name: 'Washington D.C.' },
  { abbr: 'DE', name: 'Delaware' }, { abbr: 'FL', name: 'Florida' },
  { abbr: 'GA', name: 'Georgia' }, { abbr: 'HI', name: 'Hawaii' },
  { abbr: 'ID', name: 'Idaho' }, { abbr: 'IL', name: 'Illinois' },
  { abbr: 'IN', name: 'Indiana' }, { abbr: 'IA', name: 'Iowa' },
  { abbr: 'KS', name: 'Kansas' }, { abbr: 'KY', name: 'Kentucky' },
  { abbr: 'LA', name: 'Louisiana' }, { abbr: 'ME', name: 'Maine' },
  { abbr: 'MD', name: 'Maryland' }, { abbr: 'MA', name: 'Massachusetts' },
  { abbr: 'MI', name: 'Michigan' }, { abbr: 'MN', name: 'Minnesota' },
  { abbr: 'MS', name: 'Mississippi' }, { abbr: 'MO', name: 'Missouri' },
  { abbr: 'MT', name: 'Montana' }, { abbr: 'NE', name: 'Nebraska' },
  { abbr: 'NV', name: 'Nevada' }, { abbr: 'NH', name: 'New Hampshire' },
  { abbr: 'NJ', name: 'New Jersey' }, { abbr: 'NM', name: 'New Mexico' },
  { abbr: 'NY', name: 'New York' }, { abbr: 'NC', name: 'North Carolina' },
  { abbr: 'ND', name: 'North Dakota' }, { abbr: 'OH', name: 'Ohio' },
  { abbr: 'OK', name: 'Oklahoma' }, { abbr: 'OR', name: 'Oregon' },
  { abbr: 'PA', name: 'Pennsylvania' }, { abbr: 'RI', name: 'Rhode Island' },
  { abbr: 'SC', name: 'South Carolina' }, { abbr: 'SD', name: 'South Dakota' },
  { abbr: 'TN', name: 'Tennessee' }, { abbr: 'TX', name: 'Texas' },
  { abbr: 'UT', name: 'Utah' }, { abbr: 'VT', name: 'Vermont' },
  { abbr: 'VA', name: 'Virginia' }, { abbr: 'WA', name: 'Washington' },
  { abbr: 'WV', name: 'West Virginia' }, { abbr: 'WI', name: 'Wisconsin' },
  { abbr: 'WY', name: 'Wyoming' },
];
