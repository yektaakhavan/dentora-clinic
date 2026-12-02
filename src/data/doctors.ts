import arashImg from "@/assets/doctors/arash-tehrani.jpg";
import danielImg from "@/assets/doctors/daniel-okafor.jpg";
import hannahImg from "@/assets/doctors/hannah-weiss.jpg";
import leilaImg from "@/assets/doctors/leila-karimi.jpg";
import marcoImg from "@/assets/doctors/marco-bianchi.jpg";
import saraImg from "@/assets/doctors/sara-moradi.jpg";

import type { Doctor } from "./types";

/**
 * FICTIONAL PROFILES for a portfolio demo. Names, photos (AI-generated),
 * credentials and schedules do not describe real people.
 * Weekdays: 0 = Sunday … 6 = Saturday. The demo clinic is closed on Fridays.
 */
export const DOCTORS: Doctor[] = [
  {
    id: "leila-karimi",
    slug: "leila-karimi",
    name: { en: "Dr. Leila Karimi", fa: "دکتر لیلا کریمی" },
    specialty: "general",
    image: leilaImg,
    yearsExperience: 14,
    languages: ["en", "fa"],
    summary: {
      en: "Family dentist focused on preventive care and clear, unhurried explanations.",
      fa: "دندان‌پزشک خانواده با تمرکز بر پیشگیری و توضیحات روشن و بدون عجله.",
    },
    bio: {
      en: "Dr. Karimi leads general care at the clinic. Her appointments start with a conversation, and she makes a point of explaining options in plain language before any treatment begins.",
      fa: "دکتر کریمی مسئول بخش دندان‌پزشکی عمومی کلینیک است. جلسات او با گفت‌وگو آغاز می‌شود و پیش از هر درمانی، گزینه‌ها را به زبان ساده توضیح می‌دهد.",
    },
    highlights: {
      en: ["Sample credential: DDS, general dentistry", "Special interest: preventive care", "Sample membership: national dental association"],
      fa: ["مدرک نمونه: دکترای حرفه‌ای دندان‌پزشکی", "علاقه تخصصی: مراقبت پیشگیرانه", "عضویت نمونه: انجمن دندان‌پزشکی"],
    },
    serviceIds: ["general", "cosmetic", "whitening", "emergency"],
    schedule: {
      bufferMinutes: 10,
      days: {
        6: { start: "09:00", end: "17:00", breaks: [{ start: "13:00", end: "14:00" }] },
        0: { start: "09:00", end: "17:00", breaks: [{ start: "13:00", end: "14:00" }] },
        1: { start: "09:00", end: "17:00", breaks: [{ start: "13:00", end: "14:00" }] },
        3: { start: "09:00", end: "17:00", breaks: [{ start: "13:00", end: "14:00" }] },
      },
    },
  },
  {
    id: "daniel-okafor",
    slug: "daniel-okafor",
    name: { en: "Dr. Daniel Okafor", fa: "دکتر دنیل اوکافور" },
    specialty: "implantology",
    image: danielImg,
    yearsExperience: 21,
    languages: ["en", "fr"],
    summary: {
      en: "Implant dentist who plans each case step by step with detailed imaging.",
      fa: "متخصص ایمپلنت که هر درمان را مرحله‌به‌مرحله و با تصویربرداری دقیق برنامه‌ریزی می‌کند.",
    },
    bio: {
      en: "Dr. Okafor focuses on implant planning and restorative work. He is known for setting realistic timelines and walking patients through every stage of treatment.",
      fa: "دکتر اوکافور بر برنامه‌ریزی ایمپلنت و درمان‌های ترمیمی تمرکز دارد و به ارائه زمان‌بندی واقع‌بینانه و همراهی بیمار در تمام مراحل شناخته می‌شود.",
    },
    highlights: {
      en: ["Sample credential: MSc, oral implantology", "Special interest: guided implant surgery", "Speaks English and French"],
      fa: ["مدرک نمونه: کارشناسی ارشد ایمپلنتولوژی", "علاقه تخصصی: جراحی ایمپلنت هدایت‌شده", "مسلط به انگلیسی و فرانسوی"],
    },
    serviceIds: ["implants", "general", "emergency"],
    schedule: {
      bufferMinutes: 15,
      days: {
        0: { start: "10:00", end: "18:00", breaks: [{ start: "13:30", end: "14:30" }] },
        2: { start: "10:00", end: "18:00", breaks: [{ start: "13:30", end: "14:30" }] },
        4: { start: "10:00", end: "18:00", breaks: [{ start: "13:30", end: "14:30" }] },
      },
    },
  },
  {
    id: "sara-moradi",
    slug: "sara-moradi",
    name: { en: "Dr. Sara Moradi", fa: "دکتر سارا مرادی" },
    specialty: "orthodontics",
    image: saraImg,
    yearsExperience: 9,
    languages: ["en", "fa", "de"],
    summary: {
      en: "Orthodontist for teens and adults, with a focus on clear aligner treatment.",
      fa: "متخصص ارتودنسی نوجوانان و بزرگسالان با تمرکز بر درمان با الاینر شفاف.",
    },
    bio: {
      en: "Dr. Moradi treats teenagers and adults. She likes to show patients a simulated plan so they understand the steps, the timeline and their role in keeping results stable.",
      fa: "دکتر مرادی نوجوانان و بزرگسالان را درمان می‌کند. او برنامه شبیه‌سازی‌شده را به بیماران نشان می‌دهد تا مراحل، زمان‌بندی و نقش خودشان در حفظ نتیجه را درک کنند.",
    },
    highlights: {
      en: ["Sample credential: specialist certificate in orthodontics", "Special interest: clear aligners", "Speaks English, Persian and German"],
      fa: ["مدرک نمونه: تخصص ارتودنسی", "علاقه تخصصی: الاینر شفاف", "مسلط به انگلیسی، فارسی و آلمانی"],
    },
    serviceIds: ["orthodontics", "general"],
    schedule: {
      bufferMinutes: 10,
      days: {
        6: { start: "09:00", end: "16:00", breaks: [{ start: "12:30", end: "13:00" }] },
        1: { start: "09:00", end: "16:00", breaks: [{ start: "12:30", end: "13:00" }] },
        2: { start: "09:00", end: "16:00", breaks: [{ start: "12:30", end: "13:00" }] },
        3: { start: "09:00", end: "16:00", breaks: [{ start: "12:30", end: "13:00" }] },
      },
    },
  },
  {
    id: "hannah-weiss",
    slug: "hannah-weiss",
    name: { en: "Dr. Hannah Weiss", fa: "دکتر هانا وایس" },
    specialty: "pediatric",
    image: hannahImg,
    yearsExperience: 12,
    languages: ["en", "de"],
    summary: {
      en: "Pediatric dentist who keeps visits short, calm and child-led.",
      fa: "دندان‌پزشک کودکان که جلسات را کوتاه، آرام و متناسب با کودک برگزار می‌کند.",
    },
    bio: {
      en: "Dr. Weiss sees children from their first teeth through adolescence. She builds trust gradually and involves parents in every visit.",
      fa: "دکتر وایس کودکان را از رویش اولین دندان تا نوجوانی ویزیت می‌کند. او به‌تدریج اعتماد کودک را جلب می‌کند و والدین را در هر جلسه همراه می‌سازد.",
    },
    highlights: {
      en: ["Sample credential: specialist certificate in pediatric dentistry", "Special interest: anxious young patients", "Speaks English and German"],
      fa: ["مدرک نمونه: تخصص دندان‌پزشکی کودکان", "علاقه تخصصی: کودکان مضطرب", "مسلط به انگلیسی و آلمانی"],
    },
    serviceIds: ["pediatric", "general"],
    schedule: {
      bufferMinutes: 15,
      days: {
        6: { start: "08:30", end: "15:30", breaks: [{ start: "12:00", end: "12:30" }] },
        0: { start: "08:30", end: "15:30", breaks: [{ start: "12:00", end: "12:30" }] },
        2: { start: "08:30", end: "15:30", breaks: [{ start: "12:00", end: "12:30" }] },
        4: { start: "08:30", end: "15:30", breaks: [{ start: "12:00", end: "12:30" }] },
      },
    },
  },
  {
    id: "arash-tehrani",
    slug: "arash-tehrani",
    name: { en: "Dr. Arash Tehrani", fa: "دکتر آرش تهرانی" },
    specialty: "endodontics",
    image: arashImg,
    yearsExperience: 16,
    languages: ["fa", "en"],
    summary: {
      en: "Endodontist handling root canal treatment and urgent tooth pain, with evening hours.",
      fa: "متخصص درمان ریشه و دندان‌درد اورژانسی، با ساعات کاری عصر.",
    },
    bio: {
      en: "Dr. Tehrani works afternoons and evenings so patients with sudden pain can be seen after work. He favours a calm pace and explains each step during treatment.",
      fa: "دکتر تهرانی در ساعات بعدازظهر و عصر فعالیت می‌کند تا بیماران با درد ناگهانی بتوانند بعد از ساعات کاری مراجعه کنند. او با آرامش کار می‌کند و هر مرحله را حین درمان توضیح می‌دهد.",
    },
    highlights: {
      en: ["Sample credential: specialist certificate in endodontics", "Special interest: microscope-assisted treatment", "Speaks Persian and English"],
      fa: ["مدرک نمونه: تخصص درمان ریشه (اندودانتیکس)", "علاقه تخصصی: درمان با میکروسکوپ", "مسلط به فارسی و انگلیسی"],
    },
    serviceIds: ["root-canal", "emergency", "general"],
    schedule: {
      bufferMinutes: 10,
      days: {
        6: { start: "12:00", end: "20:00", breaks: [{ start: "16:00", end: "16:30" }] },
        0: { start: "12:00", end: "20:00", breaks: [{ start: "16:00", end: "16:30" }] },
        1: { start: "12:00", end: "20:00", breaks: [{ start: "16:00", end: "16:30" }] },
        2: { start: "12:00", end: "20:00", breaks: [{ start: "16:00", end: "16:30" }] },
        3: { start: "12:00", end: "20:00", breaks: [{ start: "16:00", end: "16:30" }] },
        4: { start: "12:00", end: "18:00" },
      },
    },
  },
  {
    id: "marco-bianchi",
    slug: "marco-bianchi",
    name: { en: "Dr. Marco Bianchi", fa: "دکتر مارکو بیانکی" },
    specialty: "cosmetic",
    image: marcoImg,
    yearsExperience: 11,
    languages: ["en", "it"],
    summary: {
      en: "Cosmetic dentist focused on conservative, natural-looking smile design.",
      fa: "دندان‌پزشک زیبایی با رویکرد محافظه‌کارانه و طراحی لبخند طبیعی.",
    },
    bio: {
      en: "Dr. Bianchi prefers the most conservative option that achieves a patient's goal. Consultations include photos and a proposed plan you can take home and think about.",
      fa: "دکتر بیانکی محافظه‌کارانه‌ترین گزینه‌ای را که به هدف بیمار برسد ترجیح می‌دهد. مشاوره‌های او شامل عکس و برنامه پیشنهادی است که می‌توانید با خود ببرید و درباره‌اش فکر کنید.",
    },
    highlights: {
      en: ["Sample credential: postgraduate certificate in aesthetic dentistry", "Special interest: minimal-prep veneers", "Speaks English and Italian"],
      fa: ["مدرک نمونه: دوره تکمیلی دندان‌پزشکی زیبایی", "علاقه تخصصی: لمینت با کمترین تراش", "مسلط به انگلیسی و ایتالیایی"],
    },
    serviceIds: ["cosmetic", "whitening", "implants"],
    schedule: {
      bufferMinutes: 10,
      days: {
        1: { start: "09:00", end: "17:00", breaks: [{ start: "13:00", end: "14:00" }] },
        3: { start: "09:00", end: "17:00", breaks: [{ start: "13:00", end: "14:00" }] },
        4: { start: "09:00", end: "17:00", breaks: [{ start: "13:00", end: "14:00" }] },
      },
    },
  },
];
