import cosmeticImg from "@/assets/services/cosmetic.jpg";
import emergencyImg from "@/assets/services/emergency.jpg";
import generalImg from "@/assets/services/general.jpg";
import implantsImg from "@/assets/services/implants.jpg";
import orthodonticsImg from "@/assets/services/orthodontics.jpg";
import pediatricImg from "@/assets/services/pediatric.jpg";
import rootCanalImg from "@/assets/services/root-canal.jpg";
import whiteningImg from "@/assets/services/whitening.jpg";

import type { Service } from "./types";

/**
 * SAMPLE CONTENT. Durations, prices and descriptions are illustrative for a
 * portfolio demo. They are general information, not medical advice.
 */
export const SERVICES: Service[] = [
  {
    id: "general",
    slug: "general",
    icon: "stethoscope",
    image: generalImg,
    name: { en: "General Dentistry", fa: "دندان‌پزشکی عمومی" },
    summary: {
      en: "Check-ups, cleanings and fillings — the routine care that keeps small issues small.",
      fa: "معاینه، جرم‌گیری و ترمیم؛ مراقبت‌های دوره‌ای که مشکلات کوچک را کوچک نگه می‌دارد.",
    },
    description: {
      en: "A general visit covers an examination, professional cleaning and, when needed, straightforward restorative work. It is also where your dentist explains options and plans any further treatment with you.",
      fa: "مراجعه عمومی شامل معاینه، جرم‌گیری حرفه‌ای و در صورت نیاز ترمیم‌های ساده است. در همین جلسه دندان‌پزشک گزینه‌ها را توضیح می‌دهد و در صورت لزوم برنامه درمان بعدی را با شما هماهنگ می‌کند.",
    },
    durationMinutes: 30,
    samplePrice: { min: 60, max: 120, currency: "USD" },
    visits: { en: "Usually a single visit", fa: "معمولاً یک جلسه" },
    steps: {
      en: [
        { title: "Conversation", body: "We start with any concerns and your dental history." },
        { title: "Examination", body: "A visual check of teeth and gums; X-rays only if indicated." },
        { title: "Cleaning", body: "Professional removal of plaque and tartar." },
        { title: "Plan", body: "A clear summary and, if needed, next-step options." },
      ],
      fa: [
        { title: "گفت‌وگو", body: "ابتدا نگرانی‌ها و سوابق دندانی شما را مرور می‌کنیم." },
        { title: "معاینه", body: "بررسی دندان‌ها و لثه؛ عکس رادیوگرافی فقط در صورت نیاز." },
        { title: "جرم‌گیری", body: "پاک‌سازی حرفه‌ای پلاک و جرم دندان." },
        { title: "برنامه", body: "جمع‌بندی روشن و در صورت نیاز، گزینه‌های مرحله بعد." },
      ],
    },
    faqs: {
      en: [
        { q: "How often should I have a check-up?", a: "Many people visit every six to twelve months, but your dentist will suggest an interval that suits you." },
        { q: "Is a cleaning uncomfortable?", a: "Most people find it easy. Let the team know if you feel sensitivity — the pace can be adjusted." },
      ],
      fa: [
        { q: "هر چند وقت یک‌بار باید معاینه شوم؟", a: "بسیاری از افراد هر شش تا دوازده ماه مراجعه می‌کنند، اما دندان‌پزشک فاصله مناسب شما را پیشنهاد می‌دهد." },
        { q: "آیا جرم‌گیری ناخوشایند است؟", a: "برای بیشتر افراد ساده است. اگر حساسیت دارید به تیم اطلاع دهید تا روند کار تنظیم شود." },
      ],
    },
  },
  {
    id: "cosmetic",
    slug: "cosmetic",
    icon: "sparkles",
    image: cosmeticImg,
    name: { en: "Cosmetic Dentistry", fa: "دندان‌پزشکی زیبایی" },
    summary: {
      en: "Bonding, veneers and smile refinements planned around natural-looking results.",
      fa: "باندینگ، لمینت و اصلاحات لبخند با تمرکز بر نتیجه‌ای طبیعی.",
    },
    description: {
      en: "Cosmetic treatment starts with a consultation: we listen to what you would like to change, assess suitability and walk through realistic options, timelines and maintenance before anything is decided.",
      fa: "درمان زیبایی با یک جلسه مشاوره آغاز می‌شود: خواسته شما را می‌شنویم، شرایط را بررسی می‌کنیم و پیش از هر تصمیمی گزینه‌های واقع‌بینانه، زمان‌بندی و نگهداری را توضیح می‌دهیم.",
    },
    durationMinutes: 60,
    samplePrice: { min: 250, max: 1200, currency: "USD" },
    visits: { en: "Consultation, then one to three visits", fa: "مشاوره، سپس یک تا سه جلسه" },
    steps: {
      en: [
        { title: "Consultation", body: "Your goals, photos and an assessment of suitability." },
        { title: "Design", body: "A proposed plan you can review before committing." },
        { title: "Treatment", body: "Carried out over one or more appointments." },
        { title: "Review", body: "A follow-up to check comfort and the final result." },
      ],
      fa: [
        { title: "مشاوره", body: "بررسی خواسته‌ها، عکس‌ها و مناسب بودن درمان." },
        { title: "طراحی", body: "پیشنهاد برنامه‌ای که پیش از تصمیم می‌توانید مرور کنید." },
        { title: "درمان", body: "انجام در یک یا چند جلسه." },
        { title: "پیگیری", body: "جلسه کنترل برای بررسی راحتی و نتیجه نهایی." },
      ],
    },
    faqs: {
      en: [
        { q: "Will it look natural?", a: "The plan is designed around your existing teeth and facial features; you review it before treatment begins." },
        { q: "Is cosmetic work permanent?", a: "Some options are reversible and some are not. Your dentist will explain the difference for each option." },
      ],
      fa: [
        { q: "آیا نتیجه طبیعی خواهد بود؟", a: "برنامه بر اساس دندان‌ها و فرم صورت شما طراحی می‌شود و پیش از شروع درمان آن را مرور می‌کنید." },
        { q: "آیا درمان زیبایی دائمی است؟", a: "برخی روش‌ها برگشت‌پذیرند و برخی نه. دندان‌پزشک تفاوت هر گزینه را توضیح می‌دهد." },
      ],
    },
  },
  {
    id: "implants",
    slug: "implants",
    icon: "anchor",
    image: implantsImg,
    name: { en: "Dental Implants", fa: "ایمپلنت دندان" },
    summary: {
      en: "Planning and placement of implants to replace missing teeth with a stable base.",
      fa: "برنامه‌ریزی و کاشت ایمپلنت برای جایگزینی دندان‌های از دست رفته با پایه‌ای پایدار.",
    },
    description: {
      en: "Implant care is staged. The first appointment focuses on assessment and imaging so that your dentist can explain whether an implant is suitable and what the full timeline looks like.",
      fa: "درمان ایمپلنت مرحله‌به‌مرحله است. جلسه نخست به ارزیابی و تصویربرداری اختصاص دارد تا دندان‌پزشک توضیح دهد آیا ایمپلنت برای شما مناسب است و زمان‌بندی کامل چگونه خواهد بود.",
    },
    durationMinutes: 90,
    samplePrice: { min: 1200, max: 3000, currency: "USD" },
    visits: { en: "Several visits over a few months", fa: "چند جلسه در طول چند ماه" },
    steps: {
      en: [
        { title: "Assessment", body: "Examination and 3D imaging to plan safely." },
        { title: "Placement", body: "The implant is placed in a scheduled procedure." },
        { title: "Healing", body: "A healing period with check-ins." },
        { title: "Restoration", body: "The final crown is fitted and adjusted." },
      ],
      fa: [
        { title: "ارزیابی", body: "معاینه و تصویربرداری سه‌بعدی برای برنامه‌ریزی ایمن." },
        { title: "کاشت", body: "قرار دادن ایمپلنت در یک جلسه برنامه‌ریزی‌شده." },
        { title: "ترمیم بافت", body: "دوره بهبود همراه با جلسات کنترل." },
        { title: "روکش نهایی", body: "نصب و تنظیم روکش نهایی." },
      ],
    },
    faqs: {
      en: [
        { q: "Am I a candidate for implants?", a: "Suitability depends on several factors that can only be assessed in person. The first visit is for exactly that." },
        { q: "How long does the whole process take?", a: "It varies from person to person; your dentist will give you a timeline after assessment." },
      ],
      fa: [
        { q: "آیا ایمپلنت برای من مناسب است؟", a: "این موضوع به عوامل متعددی بستگی دارد که فقط با معاینه حضوری مشخص می‌شود؛ جلسه نخست دقیقاً برای همین است." },
        { q: "کل فرایند چقدر طول می‌کشد؟", a: "از فردی به فرد دیگر متفاوت است؛ پس از ارزیابی، دندان‌پزشک زمان‌بندی را ارائه می‌دهد." },
      ],
    },
  },
  {
    id: "orthodontics",
    slug: "orthodontics",
    icon: "align",
    image: orthodonticsImg,
    name: { en: "Orthodontics", fa: "ارتودنسی" },
    summary: {
      en: "Clear aligners and braces to straighten teeth and improve bite alignment.",
      fa: "الاینر شفاف و براکت برای مرتب‌سازی دندان‌ها و بهبود جفت‌شدن فک.",
    },
    description: {
      en: "An orthodontic consultation reviews your bite and alignment, explains which approaches could work for you, and outlines how progress is monitored over the course of treatment.",
      fa: "در مشاوره ارتودنسی وضعیت بایت و ردیف دندان‌ها بررسی می‌شود، روش‌های مناسب توضیح داده می‌شود و نحوه پیگیری پیشرفت درمان مشخص می‌گردد.",
    },
    durationMinutes: 45,
    samplePrice: { min: 90, max: 180, currency: "USD" },
    visits: { en: "Consultation, then regular reviews", fa: "مشاوره، سپس جلسات کنترل منظم" },
    steps: {
      en: [
        { title: "Consultation", body: "Bite assessment, photos and scans." },
        { title: "Options", body: "Aligners or braces — pros, cons and timeline." },
        { title: "Treatment", body: "Fitting followed by regular progress visits." },
        { title: "Retention", body: "Retainers to help keep results stable." },
      ],
      fa: [
        { title: "مشاوره", body: "بررسی بایت، عکس و اسکن." },
        { title: "گزینه‌ها", body: "الاینر یا براکت؛ مزایا، محدودیت‌ها و زمان‌بندی." },
        { title: "درمان", body: "نصب و سپس جلسات منظم پیگیری." },
        { title: "نگهدارنده", body: "استفاده از ریتینر برای حفظ نتیجه." },
      ],
    },
    faqs: {
      en: [
        { q: "Am I too old for orthodontics?", a: "Adults commonly have orthodontic treatment. Suitability is assessed individually." },
        { q: "Aligners or braces?", a: "Each has trade-offs. Your orthodontist will explain which fits your situation." },
      ],
      fa: [
        { q: "آیا برای ارتودنسی دیر است؟", a: "ارتودنسی در بزرگسالان رایج است و مناسب بودن آن به‌صورت فردی بررسی می‌شود." },
        { q: "الاینر بهتر است یا براکت؟", a: "هرکدام مزایا و محدودیت‌هایی دارند؛ متخصص ارتودنسی گزینه مناسب شما را توضیح می‌دهد." },
      ],
    },
  },
  {
    id: "whitening",
    slug: "whitening",
    icon: "sun",
    image: whiteningImg,
    name: { en: "Teeth Whitening", fa: "سفید کردن دندان" },
    summary: {
      en: "Professionally supervised whitening, in clinic or with custom take-home trays.",
      fa: "سفید کردن دندان تحت نظر متخصص، در کلینیک یا با قالب اختصاصی در منزل.",
    },
    description: {
      en: "Whitening is preceded by a quick check that teeth and gums are healthy. Your dentist will explain what shade change is realistic and how to care for your teeth afterwards.",
      fa: "پیش از سفید کردن، سلامت دندان‌ها و لثه بررسی می‌شود. دندان‌پزشک توضیح می‌دهد چه میزان تغییر رنگ واقع‌بینانه است و پس از آن چگونه مراقبت کنید.",
    },
    durationMinutes: 60,
    samplePrice: { min: 180, max: 400, currency: "USD" },
    visits: { en: "One clinic visit or a short home course", fa: "یک جلسه در کلینیک یا دوره کوتاه در منزل" },
    steps: {
      en: [
        { title: "Check", body: "Confirm teeth and gums are ready for whitening." },
        { title: "Shade", body: "Record your starting shade and goal." },
        { title: "Whitening", body: "In-clinic session or custom trays for home." },
        { title: "Aftercare", body: "Simple guidance to maintain the result." },
      ],
      fa: [
        { title: "بررسی", body: "اطمینان از آماده بودن دندان‌ها و لثه." },
        { title: "رنگ", body: "ثبت رنگ فعلی و هدف." },
        { title: "سفید کردن", body: "جلسه در کلینیک یا قالب اختصاصی برای منزل." },
        { title: "مراقبت", body: "راهنمایی ساده برای حفظ نتیجه." },
      ],
    },
    faqs: {
      en: [
        { q: "Will whitening cause sensitivity?", a: "Some people notice temporary sensitivity. Your dentist can adjust the approach if needed." },
        { q: "Does whitening work on crowns or fillings?", a: "Whitening affects natural enamel, not restorations. This will be discussed during the check." },
      ],
      fa: [
        { q: "آیا سفید کردن باعث حساسیت می‌شود؟", a: "برخی افراد حساسیت موقت را تجربه می‌کنند؛ دندان‌پزشک در صورت نیاز روش را تنظیم می‌کند." },
        { q: "آیا روی روکش یا ترمیم اثر دارد؟", a: "سفید کردن روی مینای طبیعی اثر دارد، نه روی ترمیم‌ها. این موضوع در جلسه بررسی توضیح داده می‌شود." },
      ],
    },
  },
  {
    id: "root-canal",
    slug: "root-canal",
    icon: "activity",
    image: rootCanalImg,
    name: { en: "Root Canal Treatment", fa: "درمان ریشه (عصب‌کشی)" },
    summary: {
      en: "Careful endodontic treatment aimed at saving a natural tooth.",
      fa: "درمان دقیق ریشه با هدف حفظ دندان طبیعی.",
    },
    description: {
      en: "Root canal treatment cleans and seals the inside of a tooth. The appointment is paced with local anaesthesia, and your dentist explains each step and the aftercare in plain language.",
      fa: "در درمان ریشه، داخل دندان پاک‌سازی و پر می‌شود. جلسه با بی‌حسی موضعی و با آرامش انجام می‌شود و دندان‌پزشک هر مرحله و مراقبت‌های پس از آن را به زبان ساده توضیح می‌دهد.",
    },
    durationMinutes: 90,
    samplePrice: { min: 400, max: 900, currency: "USD" },
    visits: { en: "One or two visits", fa: "یک یا دو جلسه" },
    steps: {
      en: [
        { title: "Diagnosis", body: "Examination and imaging of the affected tooth." },
        { title: "Comfort", body: "Local anaesthesia before treatment begins." },
        { title: "Treatment", body: "The canals are cleaned, shaped and sealed." },
        { title: "Restore", body: "A filling or crown protects the tooth." },
      ],
      fa: [
        { title: "تشخیص", body: "معاینه و تصویربرداری از دندان." },
        { title: "آرامش", body: "بی‌حسی موضعی پیش از شروع درمان." },
        { title: "درمان", body: "پاک‌سازی، شکل‌دهی و پر کردن کانال‌ها." },
        { title: "ترمیم", body: "ترمیم یا روکش برای محافظت از دندان." },
      ],
    },
    faqs: {
      en: [
        { q: "Is a root canal painful?", a: "The treatment is done under local anaesthesia. Mild tenderness afterwards is common and usually short-lived." },
        { q: "Do I need a crown afterwards?", a: "Sometimes. Your dentist will advise based on how much of the tooth remains." },
      ],
      fa: [
        { q: "آیا درمان ریشه دردناک است؟", a: "درمان با بی‌حسی موضعی انجام می‌شود. حساسیت خفیف پس از آن رایج و معمولاً کوتاه‌مدت است." },
        { q: "آیا بعد از آن روکش لازم است؟", a: "گاهی بله. دندان‌پزشک بر اساس وضعیت باقی‌مانده دندان راهنمایی می‌کند." },
      ],
    },
  },
  {
    id: "pediatric",
    slug: "pediatric",
    icon: "baby",
    image: pediatricImg,
    name: { en: "Pediatric Dentistry", fa: "دندان‌پزشکی کودکان" },
    summary: {
      en: "Gentle, unhurried visits that help children feel at ease with dental care.",
      fa: "مراجعه‌هایی آرام و بدون عجله تا کودکان با مراقبت دندان احساس راحتی کنند.",
    },
    description: {
      en: "Children's appointments are kept short and friendly. We explain what we are doing in age-appropriate language, involve parents throughout, and share simple home-care tips.",
      fa: "جلسات کودکان کوتاه و دوستانه است. کارها را به زبان مناسب سن کودک توضیح می‌دهیم، والدین را در تمام مراحل همراه می‌کنیم و نکات ساده مراقبت در خانه را آموزش می‌دهیم.",
    },
    durationMinutes: 30,
    samplePrice: { min: 50, max: 100, currency: "USD" },
    visits: { en: "Single visit, with regular reviews", fa: "یک جلسه، همراه با معاینات دوره‌ای" },
    steps: {
      en: [
        { title: "Hello", body: "Time to get comfortable in the room." },
        { title: "Check", body: "A gentle look at teeth and gums." },
        { title: "Care", body: "Cleaning or preventive care as needed." },
        { title: "Tips", body: "Brushing and diet tips for parents." },
      ],
      fa: [
        { title: "آشنایی", body: "فرصتی برای آشنایی و راحت شدن کودک." },
        { title: "معاینه", body: "بررسی آرام دندان‌ها و لثه." },
        { title: "مراقبت", body: "تمیز کردن یا مراقبت پیشگیرانه در صورت نیاز." },
        { title: "آموزش", body: "نکات مسواک زدن و تغذیه برای والدین." },
      ],
    },
    faqs: {
      en: [
        { q: "When should my child first visit?", a: "Many families book a first visit around the time the first teeth appear. We can advise based on your child." },
        { q: "Can I stay with my child?", a: "Yes. Parents are welcome in the room throughout the appointment." },
      ],
      fa: [
        { q: "اولین مراجعه کودک چه زمانی باشد؟", a: "بسیاری از خانواده‌ها حدود زمان رویش اولین دندان‌ها مراجعه می‌کنند. بر اساس شرایط کودک شما راهنمایی می‌کنیم." },
        { q: "آیا می‌توانم کنار کودکم بمانم؟", a: "بله، حضور والدین در تمام طول جلسه مجاز است." },
      ],
    },
  },
  {
    id: "emergency",
    slug: "emergency",
    icon: "siren",
    image: emergencyImg,
    name: { en: "Emergency Dental Care", fa: "دندان‌پزشکی اورژانسی" },
    summary: {
      en: "Same-week appointments for toothache, chipped teeth and lost fillings.",
      fa: "نوبت در همان هفته برای دندان‌درد، شکستگی دندان یا افتادن ترمیم.",
    },
    description: {
      en: "Emergency slots focus on relieving discomfort and stabilising the problem, then planning any follow-up treatment. For severe swelling, difficulty breathing or heavy bleeding, contact local emergency services immediately.",
      fa: "نوبت‌های اورژانسی بر کاهش ناراحتی و پایدار کردن مشکل تمرکز دارند و سپس درمان تکمیلی برنامه‌ریزی می‌شود. در صورت تورم شدید، تنگی نفس یا خونریزی شدید، فوراً با اورژانس محلی تماس بگیرید.",
    },
    durationMinutes: 30,
    samplePrice: { min: 80, max: 200, currency: "USD" },
    visits: { en: "Single visit, follow-up if needed", fa: "یک جلسه، پیگیری در صورت نیاز" },
    steps: {
      en: [
        { title: "Triage", body: "A quick assessment of what happened." },
        { title: "Relief", body: "Steps to ease discomfort." },
        { title: "Stabilise", body: "Temporary treatment to protect the tooth." },
        { title: "Follow-up", body: "A plan for any further care." },
      ],
      fa: [
        { title: "ارزیابی", body: "بررسی سریع مشکل." },
        { title: "تسکین", body: "اقداماتی برای کاهش ناراحتی." },
        { title: "پایدارسازی", body: "درمان موقت برای محافظت از دندان." },
        { title: "پیگیری", body: "برنامه برای ادامه درمان." },
      ],
    },
    faqs: {
      en: [
        { q: "Is this an emergency service?", a: "This is a demo clinic. In a real situation with severe swelling, breathing difficulty or heavy bleeding, call your local emergency number." },
        { q: "What if no emergency slot is open today?", a: "The booking calendar shows real availability. If nothing fits, choose the earliest open day." },
      ],
      fa: [
        { q: "آیا این یک سرویس اورژانس است؟", a: "این یک کلینیک نمایشی است. در شرایط واقعی با تورم شدید، تنگی نفس یا خونریزی شدید با شماره اورژانس محلی تماس بگیرید." },
        { q: "اگر امروز نوبت خالی نبود؟", a: "تقویم رزرو زمان‌های واقعاً آزاد را نشان می‌دهد. اگر زمانی مناسب نبود، نزدیک‌ترین روز آزاد را انتخاب کنید." },
      ],
    },
  },
];
