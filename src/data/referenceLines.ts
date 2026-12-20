import { ReferenceLine } from '../types/atlas';

/**
 * Mathematically exact Earth reference parallels and meridians.
 * Obliquity of the ecliptic (approx. 23.436° for epoch 2026) places the
 * Tropics at ±23.436° and the Polar Circles at ±66.564°.
 */
export const REFERENCE_LINES: ReferenceLine[] = [
  {
    id: 'equator',
    orientation: 'latitude',
    value: 0,
    displayDegEn: '0° Latitude',
    displayDegBn: '০° অক্ষাংশ',
    nameEn: 'Equator',
    nameBn: 'বিষুবরেখা',
    categoryEn: 'Major Parallel',
    categoryBn: 'প্রধান অক্ষরেখা',
    lengthNoteEn: '40,075.017 km (WGS84 equatorial circumference)',
    lengthNoteBn: '৪০,০৭৫.০১৭ কিমি (WGS84 বিষুবীয় পরিধি)',
    summaryEn:
      'The great circle equidistant from the North and South Poles that divides Earth into the Northern and Southern Hemispheres.',
    summaryBn:
      'উত্তর ও দক্ষিণ মেরু থেকে সমদূরবর্তী মহাবৃত্ত, যা পৃথিবীকে উত্তর ও দক্ষিণ গোলার্ধে বিভক্ত করে।',
    significanceEn:
      'Locations on the Equator experience roughly 12 hours of daylight and 12 hours of night throughout the year, with minimal seasonal daylight variation.',
    significanceBn:
      'বিষুবরেখা সংলগ্ন অঞ্চলে সারা বছর প্রায় ১২ ঘণ্টা দিন ও ১২ ঘণ্টা রাত থাকে এবং ঋতুভেদে দিনের দৈর্ঘ্যের পরিবর্তন খুবই কম হয়।',
    sourceEn: 'NGA WGS84 / IUGG Reference Ellipsoid',
    sourceBn: 'NGA WGS84 / IUGG রেফারেন্স উপবৃত্ত',
    accentColorLight: '#0B63A6',
    accentColorDark: '#38BDF8',
  },
  {
    id: 'prime-meridian',
    orientation: 'longitude',
    value: 0,
    displayDegEn: '0° Longitude',
    displayDegBn: '০° দ্রাঘিমাংশ',
    nameEn: 'Prime Meridian',
    nameBn: 'মূল মধ্যরেখা',
    categoryEn: 'Reference Meridian',
    categoryBn: 'রেফারেন্স দ্রাঘিমারেখা',
    lengthNoteEn: '20,003.93 km (pole-to-pole meridian arc)',
    lengthNoteBn: '২০,০০৩.৯৩ কিমি (মেরু থেকে মেরু অর্ধবৃত্ত)',
    summaryEn:
      'The zero-degree reference line of longitude (IERS Reference Meridian, near Greenwich, London) dividing Earth into the Eastern and Western Hemispheres.',
    summaryBn:
      'দ্রাঘিমাংশের শূন্য-ডিগ্রি রেফারেন্স রেখা (লন্ডনের গ্রিনিচের নিকটবর্তী IERS রেফারেন্স মেরিডিয়ান), যা পৃথিবীকে পূর্ব ও পশ্চিম গোলার্ধে ভাগ করে।',
    significanceEn:
      'Forms the longitudinal baseline for global geographic coordinates and Coordinated Universal Time (UTC).',
    significanceBn:
      'বৈশ্বিক ভৌগোলিক স্থানাঙ্ক এবং কোঅর্ডিনেটেড ইউনিভার্সাল টাইম (UTC) নির্ধারণের মূল ভিত্তি।',
    sourceEn: 'IERS Reference Meridian / WGS84',
    sourceBn: 'IERS রেফারেন্স মেরিডিয়ান / WGS84',
    accentColorLight: '#0F766E',
    accentColorDark: '#2DD4BF',
  },
  {
    id: 'tropic-of-cancer',
    orientation: 'latitude',
    value: 23.436,
    displayDegEn: '23.436° N (approx. 23°26′ N)',
    displayDegBn: '২৩.৪৩৬° উত্তর (প্রায় ২৩°২৬′ উ.)',
    nameEn: 'Tropic of Cancer',
    nameBn: 'কর্কটক্রান্তি রেখা',
    categoryEn: 'Major Parallel',
    categoryBn: 'প্রধান অক্ষরেখা',
    lengthNoteEn: '36,788 km (approximate circle length)',
    lengthNoteBn: '৩৬,৭৮৮ কিমি (আনুমানিক পরিধি)',
    summaryEn:
      'The northernmost circle of latitude at which the Sun can appear directly overhead at solar noon, occurring around the June solstice.',
    summaryBn:
      'উত্তর গোলার্ধের সর্বোচ্চ অক্ষরেখা, যেখানে জুন মাসের অয়নান্তের সময় সূর্য ঠিক মাথার ওপর লম্বভাবে কিরণ দেয়।',
    significanceEn:
      'Marks the northern boundary of the astronomical tropics and passes directly through Bangladesh as well as parts of South Asia, North Africa, the Middle East, and Mexico.',
    significanceBn:
      'ক্রান্তীয় অঞ্চলের উত্তর সীমা নির্দেশ করে এবং এটি বাংলাদেশের মধ্য দিয়েও অতিক্রম করেছে।',
    sourceEn: 'IAU Obliquity Model (epoch ~2026)',
    sourceBn: 'IAU অক্ষীয় নতি মডেল (আনুমানিক ২০২৬)',
    accentColorLight: '#B45309',
    accentColorDark: '#FBBF24',
  },
  {
    id: 'tropic-of-capricorn',
    orientation: 'latitude',
    value: -23.436,
    displayDegEn: '23.436° S (approx. 23°26′ S)',
    displayDegBn: '২৩.৪৩৬° দক্ষিণ (প্রায় ২৩°২৬′ দ.)',
    nameEn: 'Tropic of Capricorn',
    nameBn: 'মকরক্রান্তি রেখা',
    categoryEn: 'Major Parallel',
    categoryBn: 'প্রধান অক্ষরেখা',
    lengthNoteEn: '36,788 km (approximate circle length)',
    lengthNoteBn: '৩৬,৭৮৮ কিমি (আনুমানিক পরিধি)',
    summaryEn:
      'The southernmost circle of latitude at which the Sun can appear directly overhead at solar noon, occurring around the December solstice.',
    summaryBn:
      'দক্ষিণ গোলার্ধের সর্বোচ্চ অক্ষরেখা, যেখানে ডিসেম্বর মাসের অয়নান্তের সময় সূর্য ঠিক মাথার ওপর লম্বভাবে কিরণ দেয়।',
    significanceEn:
      'Marks the southern boundary of the astronomical tropics, crossing South America, southern Africa, and Australia.',
    significanceBn:
      'ক্রান্তীয় অঞ্চলের দক্ষিণ সীমা নির্দেশ করে; এটি দক্ষিণ আমেরিকা, দক্ষিণ আফ্রিকা ও অস্ট্রেলিয়ার ওপর দিয়ে গেছে।',
    sourceEn: 'IAU Obliquity Model (epoch ~2026)',
    sourceBn: 'IAU অক্ষীয় নতি মডেল (আনুমানিক ২০২৬)',
    accentColorLight: '#B45309',
    accentColorDark: '#FBBF24',
  },
  {
    id: 'arctic-circle',
    orientation: 'latitude',
    value: 66.564,
    displayDegEn: '66.564° N (approx. 66°34′ N)',
    displayDegBn: '৬৬.৫৬৪° উত্তর (প্রায় ৬৬°৩৪′ উ.)',
    nameEn: 'Arctic Circle',
    nameBn: 'সুমেরুবৃত্ত',
    categoryEn: 'Polar Circle',
    categoryBn: 'মেরুবৃত্ত',
    lengthNoteEn: '15,948 km (approximate circle length)',
    lengthNoteBn: '১৫,৯৪৮ কিমি (আনুমানিক পরিধি)',
    summaryEn:
      'The northern polar circle above which the Sun remains above the horizon for at least one full 24-hour period in summer and below it in winter.',
    summaryBn:
      'উত্তর মেরু অঞ্চলের সীমারেখা, যার উত্তরে গ্রীষ্মকালে অন্তত একটি পূর্ণ ২৪ ঘণ্টা সূর্য অস্ত যায় না এবং শীতকালে উদিত হয় না।',
    significanceEn:
      'Defines the southern limit of the polar day (midnight sun) and polar night in the Northern Hemisphere.',
    significanceBn:
      'উত্তর গোলার্ধে নিশীথ সূর্য (polar day) ও মেরু রাতের (polar night) দক্ষিণ সীমা নির্ধারণ করে।',
    sourceEn: 'IAU Obliquity Model (epoch ~2026)',
    sourceBn: 'IAU অক্ষীয় নতি মডেল (আনুমানিক ২০২৬)',
    accentColorLight: '#475569',
    accentColorDark: '#94A3B8',
  },
  {
    id: 'antarctic-circle',
    orientation: 'latitude',
    value: -66.564,
    displayDegEn: '66.564° S (approx. 66°34′ S)',
    displayDegBn: '৬৬.৫৬৪° দক্ষিণ (প্রায় ৬৬°৩৪′ দ.)',
    nameEn: 'Antarctic Circle',
    nameBn: 'কুমেরুবৃত্ত',
    categoryEn: 'Polar Circle',
    categoryBn: 'মেরুবৃত্ত',
    lengthNoteEn: '15,948 km (approximate circle length)',
    lengthNoteBn: '১৫,৯৪৮ কিমি (আনুমানিক পরিধি)',
    summaryEn:
      'The southern polar circle south of which the Sun remains continuously above or below the horizon for at least 24 hours at the solstices.',
    summaryBn:
      'দক্ষিণ মেরু অঞ্চলের সীমারেখা, যার দক্ষিণে অয়নান্তের সময় অন্তত ২৪ ঘণ্টা সূর্য দিগন্তের ওপরে বা নিচে থাকে।',
    significanceEn:
      'Encloses almost the entire continent of Antarctica and the surrounding Southern Ocean pack-ice zone.',
    significanceBn:
      'অ্যান্টার্কটিকা মহাদেশের অধিকাংশ অঞ্চল এবং সংলগ্ন দক্ষিণ মহাসাগরকে ঘিরে রেখেছে।',
    sourceEn: 'IAU Obliquity Model (epoch ~2026)',
    sourceBn: 'IAU অক্ষীয় নতি মডেল (আনুমানিক ২০২৬)',
    accentColorLight: '#475569',
    accentColorDark: '#94A3B8',
  },
  {
    id: 'international-date-line',
    orientation: 'longitude',
    value: 180,
    displayDegEn: '±180° Longitude (nominal)',
    displayDegBn: '±১৮০° দ্রাঘিমাংশ (তাত্ত্বিক)',
    nameEn: 'International Date Line',
    nameBn: 'আন্তর্জাতিক তারিখ রেখা',
    categoryEn: 'Date Reference Line',
    categoryBn: 'তারিখ নির্ধারক রেখা',
    lengthNoteEn: 'Deviates locally around Pacific nations (real polyline in Phase 2/6)',
    lengthNoteBn: 'প্রশান্ত মহাসাগরীয় দ্বীপরাষ্ট্রগুলোর সুবিধার্থে বাস্তব রেখাটি কিছু স্থানে বাঁকানো (ফেজ ২/৬-এ যুক্ত হবে)',
    summaryEn:
      'The nominal boundary at 180° longitude separating one calendar day from the next across the central Pacific Ocean.',
    summaryBn:
      '১৮০° দ্রাঘিমার তাত্ত্বিক রেখা, যা মধ্য প্রশান্ত মহাসাগরে একটি ক্যালেন্ডার দিনকে পরবর্তী দিন থেকে আলাদা করে।',
    significanceEn:
      'Note: The mathematical 180° meridian is shown here. The official legal date line zigzags east and west to avoid splitting countries such as Kiribati and Fiji.',
    significanceBn:
      'দ্রষ্টব্য: এখানে গাণিতিক ১৮০° দ্রাঘিমারেখা দেখানো হয়েছে। বাস্তবে কিরিবাতি ও ফিজির মতো দেশগুলোকে এক তারিখের মধ্যে রাখতে আন্তর্জাতিক তারিখ রেখাটি বাঁকানো।',
    sourceEn: 'WGS84 180° Meridian (legal deviations noted)',
    sourceBn: 'WGS84 ১৮০° মেরিডিয়ান (আইনি বিচ্যুতি উল্লিখিত)',
    accentColorLight: '#6366F1',
    accentColorDark: '#818CF8',
  },
];
