export type Lang = 'fa' | 'en';
export type PageKey = 'home' | 'about' | 'members' | 'gallery' | 'articles' | 'contact';

export const PALETTE_COLORS = [
  { id: 'terracotta', hex: '#d14e24', labelFa: 'نارنجی آجری', labelEn: 'Terracotta' },
  { id: 'rose', hex: '#e5679b', labelFa: 'صورتی', labelEn: 'Rose' },
  { id: 'violet', hex: '#8e5bb8', labelFa: 'بنفش', labelEn: 'Violet' },
  { id: 'cobalt', hex: '#4E67B1', labelFa: 'آبی کبالت', labelEn: 'Cobalt' },
  { id: 'teal', hex: '#0d7c66', labelFa: 'سبز یشمی', labelEn: 'Teal' },
] as const;

export const NAV_ITEMS: { key: PageKey; labelFa: string; labelEn: string }[] = [
  { key: 'home', labelFa: 'خانه', labelEn: 'Home' },
  { key: 'about', labelFa: 'درباره من', labelEn: 'About' },
  { key: 'members', labelFa: 'اعضا', labelEn: 'Members' },
  { key: 'gallery', labelFa: 'گالری', labelEn: 'Gallery' },
  { key: 'articles', labelFa: 'مقالات', labelEn: 'Articles' },
  { key: 'contact', labelFa: 'ارتباط با من', labelEn: 'Contact' },
];

export interface InfoBox {
  title: string;
  value: string;
}

export interface SiteStrings {
  brand: string;
  hello: string;
  firstName: string;
  lastName: string;
  job: string;
  heroCaption: string;
  cvButton: string;
  aboutTitle: string;
  aboutHeadline: string;
  aboutText: string;
  timelineTitle: string;
  skillsTitle: string;
  reviewsTitle: string;
  servicesTitle: string;
  articlesTitle: string;
  galleryTitle: string;
  membersTitle?: string;
  competenciesTitle: string;
  educationTitle: string;
  licensesTitle: string;
  contactWaysTitle: string;
  contactFormTitle: string;
  footerText: string;
  allCategory: string;
  shareLabel: string;
  tagsLabel: string;
  readingTimeLabel: string;
  minuteLabel: string;
  backLabel: string;
  closeLabel: string;
  sendLabel: string;
  sentSuccess: string;
  fields: {
    name: string;
    phone?: string;
    email: string;
    subject: string;
    message: string;
  };
  infoBoxes: InfoBox[];
  navLabels?: Partial<Record<PageKey, string>>;
}

export interface ExperienceItem {
  dateFa: string;
  dateEn: string;
  positionFa: string;
  positionEn: string;
  companyFa: string;
  companyEn: string;
}

export interface SkillItem {
  id: string;
  name: string;
  icon: string;
}

export interface ReviewItem {
  id: string;
  avatar: string;
  nameFa: string;
  nameEn: string;
  companyFa: string;
  companyEn: string;
  quoteFa: string;
  quoteEn: string;
}

export interface ServiceItem {
  id: string;
  icon: string;
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
}

export interface CompetencyItem {
  fa: string;
  en: string;
}

export interface EducationItem {
  dateFa: string;
  dateEn: string;
  degreeFa: string;
  degreeEn: string;
  schoolFa: string;
  schoolEn: string;
}

export interface LicenseItem {
  id: string;
  image: string;
  titleFa: string;
  titleEn: string;
  issuerFa: string;
  issuerEn: string;
}

export interface ProjectItem {
  id: number;
  image: string;
  images?: string[];
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
  categoriesFa: string[];
  categoriesEn: string[];
}

export interface ArticleItem {
  id: string;
  image: string;
  dateFa: string;
  dateEn: string;
  titleFa: string;
  titleEn: string;
  tagsFa: string[];
  tagsEn: string[];
  paragraphsFa: string[];
  paragraphsEn: string[];
}

export interface ContactChannelItem {
  id: string;
  icon: string;
  labelFa: string;
  labelEn: string;
  value: string;
  href: string;
}

export interface SocialLinkItem {
  id: string;
  labelFa: string;
  labelEn: string;
  icon: string;
  href: string;
}

export interface TeamMemberItem {
  id: string;
  image: string;
  nameFa: string;
  nameEn: string;
  roleFa: string;
  roleEn: string;
  bioFa: string;
  bioEn: string;
  skillsFa?: string[];
  skillsEn?: string[];
  email?: string;
  phone?: string;
  href?: string;
}

export interface SiteContent {
  siteInfo: {
    fa: SiteStrings;
    en: SiteStrings;
  };
  heroImage: string;
  siteIcon?: string;
  cvUrl?: string;
  cvFileName?: string;
  experiences: ExperienceItem[];
  skills: SkillItem[];
  reviews: ReviewItem[];
  services: ServiceItem[];
  competencies: CompetencyItem[];
  education: EducationItem[];
  licenses: LicenseItem[];
  members?: TeamMemberItem[];
  projects: ProjectItem[];
  articles: ArticleItem[];
  contactChannels: ContactChannelItem[];
  socialLinks: SocialLinkItem[];
}

export interface ContactMessage {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export const PROJECT_CATEGORIES = [
  { id: 'all', fa: 'همه', en: 'All' },
  { id: 'ui', fa: 'رابط کاربری', en: 'UI Design' },
  { id: 'social', fa: 'سوشال مدیا', en: 'Social Media' },
  { id: 'print', fa: 'طراحی چاپ', en: 'Print Design' },
  { id: 'logo', fa: 'لوگو', en: 'Logo' },
];

export function isSafeUrl(url: string, allowContactSchemes = false): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (trimmed.startsWith('#')) return allowContactSchemes;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return true;
    if (allowContactSchemes && (parsed.protocol === 'mailto:' || parsed.protocol === 'tel:')) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function safeImageUrl(url: string, fallback = ''): string {
  return isSafeUrl(url, false) ? url.trim() : fallback;
}

export function safeHref(url: string): string {
  return isSafeUrl(url, true) ? url.trim() : '#';
}

export function getNavLabel(
  key: PageKey,
  lang: Lang,
  navLabels?: Partial<Record<PageKey, string>>
): string {
  const custom = navLabels?.[key]?.trim();
  if (custom) return custom;
  const fallback = NAV_ITEMS.find((item) => item.key === key);
  if (!fallback) return key;
  return lang === 'fa' ? fallback.labelFa : fallback.labelEn;
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  siteInfo: {
    fa: {
      brand: 'پارس فولیو',
      hello: 'سلام',
      firstName: 'ایلیا حسینی',
      lastName: 'هستم.',
      job: 'طراح گرافیک و رابط کاربری (UI)',
      heroCaption:
        'من طراح جهان‌های بصری‌ام؛ می‌کوشم تا هر پیکسل را به ماجرایی بدل کنم. در مرز رنگ و معنا، تجربه‌ای ناب برای نگاه‌ها می‌آفرینم.',
      cvButton: 'فایل رزومه',
      aboutTitle: 'درباره من',
      aboutHeadline: 'طراحی گرافیک، زبان بی‌کلام زیبایی',
      aboutText:
        'هر پروژه فرصتی‌ست برای ساختن جهانی تازه. به‌عنوان گرافیست و طراح UI، باور دارم زیبایی می‌تواند مسیر تجربه‌ها را دگرگون کند.',
      timelineTitle: 'عناوین شغلی',
      skillsTitle: 'مهارت‌ها',
      reviewsTitle: 'نظر مشتریان',
      servicesTitle: 'خدمات',
      articlesTitle: 'مقالات',
      galleryTitle: 'نمونه کار‌ها',
      membersTitle: 'اعضای تیم',
      competenciesTitle: 'توانمندی‌ها',
      educationTitle: 'تحصیلات',
      licensesTitle: 'لایسنس‌ها',
      contactWaysTitle: 'راه‌های ارتباطی',
      contactFormTitle: 'فرم تماس',
      footerText: 'تمامی حقوق فکری این وب‌سایت متعلق به ایلیا حسینی می‌باشد.',
      allCategory: 'همه',
      shareLabel: 'اشتراک گذاری',
      tagsLabel: 'برچسب‌ها',
      readingTimeLabel: 'زمان مطالعه',
      minuteLabel: 'دقیقه',
      backLabel: 'بازگشت',
      closeLabel: 'بستن',
      sendLabel: 'ارسال',
      sentSuccess: 'پیام شما با موفقیت ثبت شد. به‌زودی با شما تماس می‌گیرم.',
      fields: {
        name: 'نام و نام خانوادگی',
        phone: 'شماره تماس',
        email: 'ایمیل (اختیاری)',
        subject: 'موضوع (اختیاری)',
        message: 'پیام شما...',
      },
      infoBoxes: [
        { title: 'تخصص', value: 'طراحی گرافیک' },
        { title: 'نحوه همکاری', value: 'ریموت' },
        { title: 'محل سکونت', value: 'مشهد' },
        { title: 'سن', value: '۲۸ سال' },
      ],
      navLabels: {
        home: 'خانه',
        about: 'درباره من',
        members: 'اعضا',
        gallery: 'گالری',
        articles: 'مقالات',
        contact: 'ارتباط با من',
      },
    },
    en: {
      brand: 'ParsFolio',
      hello: 'Hello',
      firstName: 'Ilya Hosseini.',
      lastName: 'I’m',
      job: 'Graphic and UI Designer.',
      heroCaption:
        'I create visual worlds, turning every pixel into a story and crafting unique experiences through color and meaning.',
      cvButton: 'CV File',
      aboutTitle: 'About Me',
      aboutHeadline: 'Graphic Design, the Wordless Language of Beauty',
      aboutText:
        'Every project is an opportunity to build a new world. As a graphic and UI designer, I believe that beauty can transform the way we experience things.',
      timelineTitle: 'Work Experience',
      skillsTitle: 'Skills',
      reviewsTitle: 'Client Testimonials',
      servicesTitle: 'Specialties',
      articlesTitle: 'Articles',
      galleryTitle: 'Portfolio',
      membersTitle: 'Team Members',
      competenciesTitle: 'Competencies',
      educationTitle: 'Education',
      licensesTitle: 'Certificates',
      contactWaysTitle: 'Contact Channels',
      contactFormTitle: 'Contact Form',
      footerText: 'All rights reserved for Ilya Hosseini.',
      allCategory: 'All',
      shareLabel: 'Share',
      tagsLabel: 'Tags',
      readingTimeLabel: 'Reading time',
      minuteLabel: 'min',
      backLabel: 'Back',
      closeLabel: 'Close',
      sendLabel: 'Send',
      sentSuccess: 'Your message has been sent successfully. I will get back to you soon.',
      fields: {
        name: 'Full Name',
        phone: 'Phone Number',
        email: 'Email Address (Optional)',
        subject: 'Subject (Optional)',
        message: 'Your message...',
      },
      infoBoxes: [
        { title: 'Expertise', value: 'Graphic Design' },
        { title: 'Collaboration', value: 'Remote' },
        { title: 'Location', value: 'Mashhad' },
        { title: 'Age', value: '28 years' },
      ],
      navLabels: {
        home: 'Home',
        about: 'About',
        members: 'Members',
        gallery: 'Gallery',
        articles: 'Articles',
        contact: 'Contact',
      },
    },
  },
  heroImage: '/assets/images/PHimg.webp',
  siteIcon: '',
  cvUrl: '',
  cvFileName: '',
  experiences: [
    {
      dateFa: '۱۳۹۵ – ۱۳۹۶',
      dateEn: '2016 – 2017',
      positionFa: 'طراح گرافیک جونیور',
      positionEn: 'Junior Graphic Designer',
      companyFa: 'شرکت آوانگار',
      companyEn: 'Avangard Company',
    },
    {
      dateFa: '۱۳۹۶ – ۱۳۹۸',
      dateEn: '2017 – 2019',
      positionFa: 'کارشناس تولید محتوا بصری',
      positionEn: 'Visual Content Specialist',
      companyFa: 'استودیو رنگین‌کمان',
      companyEn: 'Ranginkaman Studio',
    },
    {
      dateFa: '۱۳۹۸ – ۱۴۰۰',
      dateEn: '2018 – 2021',
      positionFa: 'سرپرست بخش طراحی',
      positionEn: 'Design Department Supervisor',
      companyFa: 'گروه خلاقیت نگاه نو',
      companyEn: 'Negahe No Creative Group',
    },
    {
      dateFa: '۱۴۰۰ – ۱۴۰۲',
      dateEn: '2021 – 2023',
      positionFa: 'مدیر هنری',
      positionEn: 'Art Director',
      companyFa: 'آژانس تبلیغاتی موج',
      companyEn: 'Mowj Advertising Agency',
    },
    {
      dateFa: '۱۴۰۲ – ۱۴۰۴',
      dateEn: '2023 – 2025',
      positionFa: 'مشاور برندینگ و طراحی',
      positionEn: 'Branding & Design Consultant',
      companyFa: 'استودیو هور',
      companyEn: 'Hoor Studio',
    },
  ],
  skills: [
    { id: 'illustrator', name: 'Adobe Illustrator', icon: '/assets/icons/illustrator.svg' },
    { id: 'photoshop', name: 'Adobe Photoshop', icon: '/assets/icons/photoshop.svg' },
    { id: 'premiere', name: 'Adobe Premiere', icon: '/assets/icons/premiere.svg' },
    { id: 'indesign', name: 'Adobe InDesign', icon: '/assets/icons/indesign.svg' },
    { id: 'figma', name: 'Figma', icon: '/assets/icons/figma.svg' },
    { id: 'coreldraw', name: 'CorelDRAW', icon: '/assets/icons/coreldraw.svg' },
    { id: 'sketch', name: 'Sketch', icon: '/assets/icons/sketch.svg' },
    { id: 'framer', name: 'Framer', icon: '/assets/icons/framer.svg' },
  ],
  reviews: [
    {
      id: 'kamran',
      avatar: '/assets/images/review-kamran.webp',
      nameFa: 'کامران لطفی',
      nameEn: 'Kamran Lotfi',
      companyFa: 'شرکت تکتا',
      companyEn: 'Tekta Company',
      quoteFa:
        'نتیجه نهایی از چیزی که انتظار داشتیم بهتر شد. طراحی‌ها همزمان ساده و حرفه‌ای بودند. قطعاً در پروژه‌های آینده هم همکاری می‌کنیم.',
      quoteEn:
        'The result was even better than we expected. The designs were clean and professional. We look forward to working together again.',
    },
    {
      id: 'mahtab',
      avatar: '/assets/images/review-mahtab.webp',
      nameFa: 'مهتاب رضایی',
      nameEn: 'Mahtab Rezaei',
      companyFa: 'گروه صنعتی روشا',
      companyEn: 'Rosha Industrial Group',
      quoteFa:
        'برای هویت بصری برند دنبال طرحی خلاقانه و مدرن بودیم و دقیقاً همان چیزی که نیاز داشتیم تحویل گرفتیم. کیفیت و تعهد در کار کاملاً مشهود بود.',
      quoteEn:
        'We needed a creative, modern brand identity, and got exactly what we wanted. The work showed great quality and commitment.',
    },
    {
      id: 'payam',
      avatar: '/assets/images/review-payam.webp',
      nameFa: 'پیام خالقی',
      nameEn: 'Payam Khaleghi',
      companyFa: 'استودیو تبلیغاتی پندار',
      companyEn: 'Pendar Advertising Studio',
      quoteFa:
        'همه چیز طبق زمان‌بندی انجام شد. ارتباط با طراح سریع و شفاف بود. پیشنهادهای خوبی هم برای بهبود طرح‌ها ارائه شد که خیلی به ما کمک کرد.',
      quoteEn:
        'Everything was done on time. Communication was fast and clear, and the design suggestions really helped us.',
    },
    {
      id: 'afshin',
      avatar: '/assets/images/review-afshin.webp',
      nameFa: 'افشین موسوی',
      nameEn: 'Afshin Mousavi',
      companyFa: 'شرکت آریانا',
      companyEn: 'Ariana Company',
      quoteFa:
        'از همکاری با ایلیا رضایت کامل داریم. لوگو و اقلام تبلیغاتی دقیقا با هویت برند ما همخوانی داشت. نتیجه کار حرفه‌ای و چشم‌نواز شد.',
      quoteEn:
        'We are very satisfied with working with Ilya. The logo and materials fit our brand perfectly. The result was professional and visually striking.',
    },
  ],
  services: [
    {
      id: 'ui-design',
      icon: '/assets/icons/palette.svg',
      titleFa: 'طراحی رابط کاربری',
      titleEn: 'UI Design',
      descFa:
        'طراحی صفحات وب و اپلیکیشن با ظاهری زیبا و کاربرپسند که باعث تعامل بهتر کاربر با محصول می‌شود و تجربه‌ای یکپارچه و حرفه‌ای خلق می‌کند.',
      descEn:
        'Designing attractive, user-friendly interfaces that drive interaction and deliver a smooth experience.',
    },
    {
      id: 'brand-identity',
      icon: '/assets/icons/pen-nib.svg',
      titleFa: 'طراحی هویت بصری برند',
      titleEn: 'Brand Visual Identity Design',
      descFa:
        'خلق لوگو، رنگ‌بندی و استایل اختصاصی برای برندها با هدف ایجاد تصویری ماندگار و منسجم در ذهن مخاطبان و افزایش اعتبار برند.',
      descEn:
        'Creating logos, color palettes, and a unique style to build a cohesive, memorable brand image and enhance credibility.',
    },
    {
      id: 'brand-refresh',
      icon: '/assets/icons/arrows-clockwise.svg',
      titleFa: 'بازطراحی و به‌روزرسانی گرافیکی برند',
      titleEn: 'Brand Redesign and Graphic Refresh',
      descFa:
        'تحلیل نقاط ضعف هویت بصری فعلی و بازآفرینی طراحی‌ها به‌روزی که جایگاه برند را تقویت کرده و تصویر تازه‌ای در بازار ایجاد کند.',
      descEn:
        'Analyzing the current visual identity and creating updated designs that strengthen the brand and introduce a fresh image.',
    },
  ],
  competencies: [
    { fa: 'طراحی بصری', en: 'Visual Design' },
    { fa: 'طراحی رابط کاربری', en: 'UI Design' },
    { fa: 'تفکر تجربه کاربری', en: 'UX Thinking' },
    { fa: 'مدلسازی تعاملی', en: 'Prototyping' },
    { fa: 'دیزاین سیستم', en: 'Design Systems' },
    { fa: 'برندینگ', en: 'Branding' },
  ],
  education: [
    {
      dateFa: '۱۳۸۸ - ۱۳۹۲',
      dateEn: '2009 – 2013',
      degreeFa: 'دیپلم هنرهای تجسمی',
      degreeEn: 'Diploma in Visual Arts',
      schoolFa: 'هنرستان هنرهای زیبای مشهد',
      schoolEn: 'Mashhad School of Fine Arts',
    },
    {
      dateFa: '۱۳۹۲ - ۱۳۹۶',
      dateEn: '2013 – 2017',
      degreeFa: 'کارشناسی گرافیک',
      degreeEn: 'Bachelor’s Degree in Graphic Design',
      schoolFa: 'دانشگاه فردوسی مشهد',
      schoolEn: 'Ferdowsi University of Mashhad',
    },
    {
      dateFa: '۱۳۹۷ - ۱۳۹۹',
      dateEn: '2018 – 2020',
      degreeFa: 'کارشناسی ارشد ارتباط تصویری',
      degreeEn: 'Master’s Degree in Visual Communication',
      schoolFa: 'دانشگاه هنر تهران',
      schoolEn: 'University of Art, Tehran',
    },
    {
      dateFa: '۱۳۹۹ - ۱۴۰۱',
      dateEn: '2020 – 2022',
      degreeFa: 'دکتری پژوهش هنر',
      degreeEn: 'PhD in Art Research',
      schoolFa: 'دانشگاه تربیت مدرس تهران',
      schoolEn: 'Tarbiat Modares University',
    },
  ],
  licenses: [
    {
      id: 'google',
      image: '/assets/images/cert-google.webp',
      titleFa: 'مبانی طراحی تجربه کاربری',
      titleEn: 'Foundations of UX Design',
      issuerFa: 'گوگل به همکاری کورسرا',
      issuerEn: 'Google via Coursera',
    },
    {
      id: 'aoac',
      image: '/assets/images/cert-aoac.webp',
      titleFa: 'تخصص در طراحی UI / UX',
      titleEn: 'UI / UX Design Specialization',
      issuerFa: 'آکادمی هنر و طراحی لندن',
      issuerEn: 'Academy of Arts and Design London',
    },
    {
      id: 'calarts',
      image: '/assets/images/cert-calarts.webp',
      titleFa: 'دوره حرفه‌ای طراحی رابط کاربری',
      titleEn: 'UI / UX Design Specialization',
      issuerFa: 'موسسه هنرهای کالیفرنیا',
      issuerEn: 'California Institute of the Arts',
    },
    {
      id: 'uxdi',
      image: '/assets/images/cert-uxdi.webp',
      titleFa: 'مبانی طراحی UX',
      titleEn: 'Certificate in UX Design Fundamentals',
      issuerFa: 'دانشگاه گلاسکو کلدونیان',
      issuerEn: 'Glasgow Caledonian University',
    },
  ],
  members: [
    {
      id: 'member-1',
      image: '/assets/images/PHimg.webp',
      nameFa: 'ایلیا حسینی',
      nameEn: 'Ilya Hosseini',
      roleFa: 'مدیر هنری و طراح رابط کاربری',
      roleEn: 'Art Director & UI Designer',
      bioFa:
        'سرپرست تیم طراحی با تمرکز بر ساخت هویت بصری ماندگار، سیستم‌های طراحی و تجربه‌های دیجیتال مینیمال و کاربرمحور.',
      bioEn:
        'Design team lead focused on building cohesive visual identities, scalable design systems, and clean user-centered digital experiences.',
      skillsFa: ['مدیریت هنری', 'طراحی UI', 'برندینگ'],
      skillsEn: ['Art Direction', 'UI Design', 'Branding'],
      email: 'IliyaH08@gmail.com',
      phone: '',
      href: '',
    },
    {
      id: 'member-2',
      image: '/assets/images/review-mahtab.webp',
      nameFa: 'مهتاب رضایی',
      nameEn: 'Mahtab Rezaei',
      roleFa: 'استراتژیست برند و تولید محتوا',
      roleEn: 'Brand Strategist & Content Lead',
      bioFa:
        'متخصص تدوین استراتژی برند، روایت بصری و هدایت کمپین‌های شبکه‌های اجتماعی برای ایجاد ارتباط مؤثر با مخاطبان.',
      bioEn:
        'Specialist in brand strategy, visual storytelling, and social campaign direction to create lasting audience engagement.',
      skillsFa: ['استراتژی برند', 'محتوا', 'سوشال مدیا'],
      skillsEn: ['Brand Strategy', 'Content', 'Social Media'],
      email: '',
      phone: '',
      href: '',
    },
    {
      id: 'member-3',
      image: '/assets/images/review-kamran.webp',
      nameFa: 'کامران لطفی',
      nameEn: 'Kamran Lotfi',
      roleFa: 'طراح گرافیک و هویت بصری',
      roleEn: 'Graphic & Identity Designer',
      bioFa:
        'علاقه‌مند به تایپوگرافی، طراحی لوگو و بسته‌بندی خلاقانه با نگاه دقیق به جزئیات چاپی و دیجیتال.',
      bioEn:
        'Passionate about typography, logo crafting, and packaging design with sharp attention to both print and digital detail.',
      skillsFa: ['لوگو', 'بسته‌بندی', 'تایپوگرافی'],
      skillsEn: ['Logo', 'Packaging', 'Typography'],
      email: '',
      phone: '',
      href: '',
    },
  ],
  projects: [
    {
      id: 1116,
      image: '/assets/images/NK-6.webp',
      titleFa: 'طراحی رابط کاربری (UI) اپلیکیشن موبایل منو کافه رستوران',
      titleEn: 'Cafe & Restaurant Mobile Menu UI Design',
      descFa:
        'طراحی رابط کاربری پیشرفته اپلیکیشن موبایل برای سیستم سفارش‌دهی کافی‌شاپ، که با بهره‌گیری از اصول طراحی تعاملی و تجربه کاربری (UX/UI) توسعه یافته است. این طراحی با استفاده از چیدمان مینیمال و کاربرپسند، امکان پیمایش سریع و دسترسی آسان به منوها و گزینه‌های سفارشی‌سازی را فراهم می‌کند.',
      descEn:
        'Modern mobile app interface design for a cafe ordering system, crafted with minimal layout, fast navigation, and clean product presentation tailored for regional RTL audiences.',
      categoriesFa: ['رابط کاربری'],
      categoriesEn: ['UI Design'],
    },
    {
      id: 1115,
      image: '/assets/images/NK-3.webp',
      titleFa: 'طراحی سفارشی لوگو تایپوگرافی نام کامل',
      titleEn: 'Custom Calligraphic Logotype Design',
      descFa:
        'لوگوی اختصاصی که با استفاده از خطاطی مدرن و خلاقانه به اجرا درآمده است. این لوگو با تلفیق حروف و سبک‌های بصری منحصربه‌فرد در سه رنگ‌بندی زرد، سفید و نارنجی ارائه شده و با تمرکز بر خوانایی، زیبایی‌شناسی و حفظ اصالت فرهنگی بهینه‌سازی شده است.',
      descEn:
        'Bespoke calligraphic logotype presented in three color variations (yellow, white, orange), balancing contemporary minimalism with cultural authenticity and legibility.',
      categoriesFa: ['لوگو'],
      categoriesEn: ['Logo'],
    },
    {
      id: 1114,
      image: '/assets/images/NK-5.webp',
      titleFa: 'طراحی لوگو و بسته‌بندی مجموعه نان‌خان',
      titleEn: 'Nankhan Bakery Logo & Packaging',
      descFa:
        'طراحی لوگو و بسته‌بندی اختصاصی برای مجموعه نان‌خان که با الهام از هنر سنتی و الگوهای مدرن خلق شده است. استفاده از خطاطی فارسی، رنگ‌های طبیعی و الگوهای دست‌چین‌شده از انواع نان و شیرینی، حس اصالت و تازگی محصولات را به‌خوبی منتقل می‌کند.',
      descEn:
        'Custom visual identity and sustainable packaging system for Nankhan bakery, blending Persian calligraphy with warm natural textures and hand-drawn bakery motifs.',
      categoriesFa: ['طراحی چاپ', 'لوگو'],
      categoriesEn: ['Print Design', 'Logo'],
    },
    {
      id: 1112,
      image: '/assets/images/NK-1.webp',
      titleFa: 'طراحی پست‌های اینستاگرام مجموعه پرورش گل و گیاه',
      titleEn: 'Botanical Nursery Instagram Post Series',
      descFa:
        'مجموعه‌ای از سه پست اینستاگرامی خلاقانه با تمرکز بر زیبایی‌شناسی طبیعی و هویت بصری قوی. این پست‌ها با تصاویر باکیفیت از گیاهان، المان‌های چوبی و چیدمان مینیمال، حس تازگی و طبیعت را به نمایش می‌گذارند.',
      descEn:
        'A curated trio of Instagram posts for a botanical nursery using high-resolution plant imagery, warm wooden textures, and serene minimal typography.',
      categoriesFa: ['سوشال مدیا'],
      categoriesEn: ['Social Media'],
    },
    {
      id: 1111,
      image: '/assets/images/NK-4.webp',
      titleFa: 'طراحی لوگو و تگ مجموعه لباس و فشن FS',
      titleEn: 'FS Fashion Brand Logo & Hang Tag',
      descFa:
        'طراحی لوگو و تگ اختصاصی برای مجموعه لباس و فشن FS با الهام از سبک‌های مدرن و مینیمال. لوگو با حروف در هم‌تنیده و رنگ‌بندی بنفش و سفید، هویت شیک برند را به نمایش می‌گذارد و تگ قرمز زنده حس لوکس و حرفه‌ای را تکمیل می‌کند.',
      descEn:
        'Monogram logo and woven apparel hang tag designed for FS fashion label, combining bold intertwined typography with high-contrast violet and crimson accents.',
      categoriesFa: ['لوگو'],
      categoriesEn: ['Logo'],
    },
    {
      id: 1110,
      image: '/assets/images/NK-8.webp',
      titleFa: 'طراحی رابط کاربری اپلیکیشن مدیریت تیم ریماس',
      titleEn: 'Rimas Team Management App UI',
      descFa:
        'طراحی رابط کاربری اپلیکیشن ریماس، یک پلتفرم دیجیتال برای مدیریت وظایف و همکاری تیمی. ویژگی‌هایی نظیر برنامه‌ریزی، تخصیص وظایف، چت گروهی و اعلان‌های لحظه‌ای با رنگ‌های ملایم و آیکون‌های خوانا پیاده‌سازی شده است.',
      descEn:
        'Intuitive task and team collaboration app UI featuring sprint tracking, group messaging, real-time alerts, and an approachable color system.',
      categoriesFa: ['رابط کاربری'],
      categoriesEn: ['UI Design'],
    },
    {
      id: 1109,
      image: '/assets/images/NK-7.webp',
      titleFa: 'طراحی پست اینستاگرام پیج پزشکی و سلامت تغذیه',
      titleEn: 'Medical & Nutrition Social Media Post',
      descFa:
        'طراحی پست اینستاگرام برای پیج پزشکی و سلامت تغذیه با تمرکز بر آموزش و جذابیت بصری. استفاده از پس‌زمینه آبی گرادیانی و تصویر بلوبری همراه با تایپوگرافی خوانا، حس تازگی و اعتماد را منتقل می‌کند.',
      descEn:
        'Educational nutrition post designed for Instagram featuring cool blue gradients, fresh photography, and balanced typography to inspire trust and clarity.',
      categoriesFa: ['سوشال مدیا'],
      categoriesEn: ['Social Media'],
    },
    {
      id: 1100,
      image: '/assets/images/NK-2.webp',
      titleFa: 'طراحی لوگو و کارت ویزیت مجموعه نان‌خان',
      titleEn: 'Nankhan Logo & Business Card Suite',
      descFa:
        'طراحی لوگو و کارت ویزیت اختصاصی برای مجموعه نان‌خان با الهام از هنر دست‌ساز و الگوهای نان و شیرینی. کارت ویزیت با طرح‌های آب‌رنگ و جزئیات مینیمال، ترکیبی از زیبایی و کارایی را با تمرکز بر خوانایی اطلاعات تماس ارائه می‌دهد.',
      descEn:
        'Handcrafted visual suite for Nankhan bakery featuring a calligraphic wordmark paired with delicate watercolor illustrations on matte textured business cards.',
      categoriesFa: ['طراحی چاپ', 'لوگو'],
      categoriesEn: ['Print Design', 'Logo'],
    },
  ],
  articles: [
    {
      id: 'ui-vs-ux',
      image: '/assets/images/article-ui-ux.webp',
      dateFa: '۱۴۰۴/۰۴/۲۳',
      dateEn: '2025/07/13',
      titleFa: 'طراحی رابط کاربری (UI) در مقابل تجربه کاربری (UX): تفاوت‌ها و هم‌پوشانی‌ها',
      titleEn: 'User Interface (UI) vs. User Experience (UX): Differences and Overlaps',
      tagsFa: ['تجربه کاربری', 'طراحی رابط کاربری'],
      tagsEn: ['UX Design', 'UI Design'],
      paragraphsFa: [
        'در دنیای طراحی دیجیتال، دو مفهوم UI و UX اغلب کنار هم به‌کار می‌روند و گاهی با هم اشتباه گرفته می‌شوند. در حالی که این دو حوزه ارتباط نزدیکی دارند، نقش‌ها و اهداف متفاوتی را دنبال می‌کنند و هرکدام تأثیر خاص خود را بر محصول نهایی می‌گذارند.',
        'تجربه کاربری (UX) به فرآیند کلی تعامل کاربر با محصول اشاره دارد. UX شامل تمام مراحل برنامه‌ریزی، تحقیق، ساختاردهی و بهینه‌سازی مسیری است که کاربر طی می‌کند تا به هدفش برسد. هدف UX این است که استفاده از محصول تا حد امکان راحت، کاربردی و لذت‌بخش باشد.',
        'در مقابل، رابط کاربری (UI) بر ظاهر بصری و نحوه نمایش عناصر تمرکز دارد. UI همان چیزی است که کاربر می‌بیند و لمس می‌کند: دکمه‌ها، رنگ‌ها، تایپوگرافی، آیکون‌ها و سایر جزئیات گرافیکی. هدف طراحی رابط کاربری، ایجاد محیطی جذاب، منسجم و قابل‌فهم است.',
        'رابطه بین UX و UI شبیه معماری یک ساختمان و طراحی دکوراسیون داخلی آن است. UX ساختار، چارچوب و مسیر را طراحی می‌کند و UI ظاهر و احساس فضا را شکل می‌دهد. در عمل، این دو حوزه هم‌پوشانی زیادی دارند و درک تفاوت و ارتباط این دو، کلید خلق محصولات دیجیتال کارآمد و دلپذیر است.',
      ],
      paragraphsEn: [
        'In digital product design, UI and UX are frequently mentioned together and sometimes confused. Although closely related, each discipline focuses on distinct goals and shapes the final product differently.',
        'User Experience (UX) encompasses the entire journey a user takes with a product — research, information architecture, and flow optimization — aiming to make every interaction effortless and rewarding.',
        'User Interface (UI) centers on the visual presentation and interactive surfaces: typography, spacing, colors, icons, and micro-interactions that build clarity and visual cohesion.',
        'Think of UX as the architectural blueprint of a building and UI as its interior styling. Successful digital products emerge when both disciplines collaborate continuously.',
      ],
    },
    {
      id: 'logo-design',
      image: '/assets/images/article-logo.webp',
      dateFa: '۱۴۰۴/۰۴/۲۳',
      dateEn: '2025/07/13',
      titleFa: 'طراحی لوگو حرفه‌ای: اصول طلایی یک لوگوی ماندگار',
      titleEn: 'Professional Logo Design: The Golden Principles of a Timeless Logo',
      tagsFa: ['لوگو', 'برندینگ'],
      tagsEn: ['Logo', 'Branding'],
      paragraphsFa: [
        'طراحی لوگوی حرفه‌ای چیزی فراتر از یک تصویر زیباست؛ لوگوی موفق باید ساده، به‌یادماندنی، قابل‌تشخیص و سازگار باشد.',
        'اولین اصل طلایی طراحی لوگو، سادگی است. لوگوی پیچیده شاید در نگاه اول جذاب به‌نظر برسد، اما در مقیاس‌های کوچک یا در استفاده‌های مختلف خوانایی و تأثیرگذاری خود را از دست می‌دهد. یک طراحی ساده کمک می‌کند لوگو هم در کارت ویزیت و هم روی بیلبورد یکسان قدرتمند دیده شود.',
        'اصل دوم، تأثیرگذاری و ماندگاری است. لوگویی موفق است که در ذهن مخاطب بماند و به‌راحتی بازشناخته شود. استفاده از فرم‌های منحصر‌به‌فرد، ترکیب هوشمندانه رنگ‌ها و هویت بصری یکپارچه می‌تواند به این هدف کمک کند.',
      ],
      paragraphsEn: [
        'Professional logo design goes far beyond creating a pretty mark. A great logo is simple, memorable, versatile, and built to endure across mediums.',
        'Simplicity comes first: intricate details disappear at small sizes like favicons or mobile icons, whereas a clean mark remains recognizable from business cards to billboards.',
        'Memorability and distinctiveness follow closely. Purposeful geometry, thoughtful color restraint, and tight alignment with the brand voice make a mark truly timeless.',
      ],
    },
    {
      id: 'common-mistakes',
      image: '/assets/images/article-mistakes.webp',
      dateFa: '۱۴۰۴/۰۴/۲۳',
      dateEn: '2025/07/13',
      titleFa: 'اشتباهات رایج طراحان گرافیک و راه‌های جلوگیری از آنها',
      titleEn: 'Common Mistakes Graphic Designers Make and How to Avoid Them',
      tagsFa: ['طراحی گرافیک', 'نکات حرفه‌ای'],
      tagsEn: ['Graphic Design', 'Tips'],
      paragraphsFa: [
        'حتی باتجربه‌ترین طراحان گرافیک هم گاهی در دام اشتباهاتی می‌افتند که می‌تواند کیفیت پروژه و اعتبار حرفه‌ای آنها را تحت تأثیر قرار دهد.',
        'یکی از رایج‌ترین اشتباهات، بی‌توجهی به نیازها و انتظارات مخاطب است. همیشه باید قبل از شروع کار، تحقیق کافی درباره مخاطبان هدف انجام دهید و ببینید چه چیزی برای آنها مهم است.',
        'اشتباه دوم، استفاده بیش‌ازحد از فونت‌ها و رنگ‌های متنوع است. بهتر است تعداد فونت‌ها و رنگ‌ها را محدود و با دقت انتخاب کنید تا هماهنگی و تمرکز طرح حفظ شود.',
      ],
      paragraphsEn: [
        'Even seasoned designers occasionally fall into habits that weaken a project’s visual clarity and professional credibility.',
        'Ignoring audience needs is one of the most frequent pitfalls. Always ground design decisions in research before diving into aesthetics.',
        'Overusing typefaces and colors introduces noise. Limiting palettes and font pairings sharpens hierarchy and strengthens brand cohesion.',
      ],
    },
    {
      id: 'fonts-typography',
      image: '/assets/images/article-typography.webp',
      dateFa: '۱۴۰۴/۰۴/۲۳',
      dateEn: '2025/07/13',
      titleFa: 'فونت‌ها و تایپوگرافی: راهنمای انتخاب و ترکیب فونت حرفه‌ای',
      titleEn: 'Fonts and Typography: A Guide to Choosing and Combining Typefaces',
      tagsFa: ['تایپوگرافی', 'فونت'],
      tagsEn: ['Typography', 'Fonts'],
      paragraphsFa: [
        'فونت و تایپوگرافی یکی از مهم‌ترین ابزارهای هویت‌بخشی به طراحی گرافیک هستند. انتخاب درست فونت می‌تواند به یک برند یا پروژه شخصیت بدهد و احساس مشخصی را به مخاطب منتقل کند.',
        'اولین نکته در انتخاب فونت، هماهنگی با ماهیت پروژه است. هر فونت داستان خودش را دارد؛ بعضی رسمی و جدی هستند، بعضی مدرن و ساده، و بعضی دیگر صمیمی و دوستانه.',
        'نکته بعدی، خوانایی و وضوح است. همیشه فونت را در ابعاد مختلف امتحان کنید و مطمئن شوید کاربران بدون زحمت می‌توانند متن را در نمایشگرهای گوناگون بخوانند.',
      ],
      paragraphsEn: [
        'Typography is among the strongest vehicles of brand identity. The right typeface communicates tone, authority, and personality before a single word is processed.',
        'Match the typeface to the nature of the project: geometric sans-serifs project clarity and modernity, while editorial serifs lend warmth and heritage.',
        'Always test legibility at realistic body and metadata sizes across light and dark surfaces to guarantee effortless readability.',
      ],
    },
    {
      id: 'trends-2025',
      image: '/assets/images/article-trends.webp',
      dateFa: '۱۴۰۴/۰۴/۲۳',
      dateEn: '2025/07/13',
      titleFa: 'ترندهای طراحی گرافیک در سال ۲۰۲۵: چه سبکی محبوب خواهد شد؟',
      titleEn: 'Graphic Design Trends in 2025: Which Styles Will Dominate?',
      tagsFa: ['ترند', 'طراحی گرافیک'],
      tagsEn: ['Trends', 'Graphic Design'],
      paragraphsFa: [
        'طراحی گرافیک همیشه بازتابی از فرهنگ، فناوری و نیازهای روز جامعه است. سال ۲۰۲۵ ترکیبی از آینده‌گرایی و بازگشت آگاهانه به گذشته را تجربه خواهد کرد.',
        'یکی از برجسته‌ترین گرایش‌های طراحی در ۲۰۲۵، ساده‌سازی هوشمند است. نه صرفاً مینیمالیسم سرد و خالی، بلکه طراحی‌هایی که با حذف پیچیدگی‌های غیرضروری، توجه کاربر را به پیام اصلی جلب می‌کنند.',
        'هم‌زمان، استفاده از رنگ‌های جسورانه و ترکیب‌های غیرمنتظره رو به افزایش است تا حالت و احساس برند را سریع و بی‌واسطه منتقل کند.',
      ],
      paragraphsEn: [
        'Visual design mirrors culture and technology. In 2025, creative direction blends forward-looking digital polish with intentional nods to classic craftsmanship.',
        'Smart simplification leads the way — removing clutter while keeping warmth, character, and unmistakable point of view.',
        'Bold accent palettes paired with disciplined neutral canvases help brands cut through noise with immediate emotional clarity.',
      ],
    },
    {
      id: 'minimal-design',
      image: '/assets/images/article-minimal.webp',
      dateFa: '۱۴۰۴/۰۴/۲۳',
      dateEn: '2025/07/13',
      titleFa: 'اصول طراحی مینیمال: چگونه با کمترین عناصر بیشترین تأثیر را بگذاریم؟',
      titleEn: 'Principles of Minimal Design: Maximum Impact with Minimal Elements',
      tagsFa: ['مینیمالیسم', 'طراحی'],
      tagsEn: ['Minimalism', 'Design'],
      paragraphsFa: [
        'طراحی مینیمال سبکی است که بر ساده‌سازی تمرکز دارد و تلاش می‌کند با حداقل عناصر بصری، بیشترین پیام و تأثیر را منتقل کند.',
        'اولین اصل در این سبک، سادگی در فرم و محتوا است. انتخاب یک پالت رنگ محدود علاوه بر ایجاد هماهنگی بصری، به برجسته‌سازی عناصر کلیدی کمک می‌کند.',
        'اصل دوم، تمرکز بر کارکرد و پیام اصلی است. هر عنصر باید نقشی مشخص داشته باشد و حذف آن نباید باعث آسیب به عملکرد یا مفهوم شود.',
      ],
      paragraphsEn: [
        'Minimal design pursues maximum clarity and emotional impact through disciplined reduction — every element earns its place.',
        'Restraint in color and typography creates calm breathing room that directs focus immediately toward the most important message.',
        'Function always drives form: when an element serves no practical or narrative purpose, removing it makes the design stronger.',
      ],
    },
  ],
  contactChannels: [
    {
      id: 'linkedin',
      icon: '/assets/icons/linkedin.svg',
      labelFa: 'لینکدین',
      labelEn: 'LinkedIn',
      value: 'IliyaHosseini_08',
      href: 'https://linkedin.com/in/yourprofile',
    },
    {
      id: 'telegram',
      icon: '/assets/icons/telegram.svg',
      labelFa: 'تلگرام',
      labelEn: 'Telegram',
      value: '@IliyaH08',
      href: 'https://t.me/yourchannel',
    },
    {
      id: 'email',
      icon: '/assets/icons/at.svg',
      labelFa: 'ایمیل',
      labelEn: 'Email',
      value: 'IliyaH08@gmail.com',
      href: 'mailto:IliyaH08@gmail.com',
    },
    {
      id: 'instagram',
      icon: '/assets/icons/instagram.svg',
      labelFa: 'اینستاگرام',
      labelEn: 'Instagram',
      value: 'IliyaHosseini_08',
      href: 'https://instagram.com/yourprofile',
    },
  ],
  socialLinks: [
    {
      id: 'telegram',
      labelFa: 'تلگرام',
      labelEn: 'Telegram',
      icon: '/assets/icons/telegram.svg',
      href: 'https://t.me/yourchannel',
    },
    {
      id: 'instagram',
      labelFa: 'اینستاگرام',
      labelEn: 'Instagram',
      icon: '/assets/icons/instagram.svg',
      href: 'https://instagram.com/yourprofile',
    },
    {
      id: 'linkedin',
      labelFa: 'لینکدین',
      labelEn: 'LinkedIn',
      icon: '/assets/icons/linkedin.svg',
      href: 'https://linkedin.com/in/yourprofile',
    },
    {
      id: 'email',
      labelFa: 'ایمیل',
      labelEn: 'Email',
      icon: '/assets/icons/at.svg',
      href: 'mailto:IliyaH08@gmail.com',
    },
  ],
};
