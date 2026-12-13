import { copyFile, cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

type Language = "fa" | "en";
type LocaleText = Record<Language, string>;
type UiBundle = { nav: Array<[string, string]>; [key: string]: any };
type Project = {
  slug: string;
  title: LocaleText;
  category: LocaleText;
  summary: LocaleText;
  description: LocaleText;
  image: string;
  color: string;
  repo: string;
  live?: string;
  focus: Record<Language, string[]>;
};

const root = path.resolve(__dirname, "..");
const out = path.join(root, "dist");
const siteUrl = (process.env.SITE_URL || "https://shayan1928.github.io/shayanAI").replace(/\/+$/, "");

const projects: Project[] = [
  { slug: "aitaz", title: { fa: "آیتاز", en: "AITAZ" }, category: { fa: "استودیوی محصول دیجیتال", en: "Digital product studio" }, summary: { fa: "ساخت سرویس‌های وب و ابزارهای کاربردی برای تبدیل ایده به محصول.", en: "Web services and practical tools that turn ideas into useful products." }, description: { fa: "آیتاز یک استودیوی محصول دیجیتال و مجموعه‌ای از سرویس‌های متصل است. تمرکز آن بر شناخت مسئله، طراحی تجربه و رساندن راهکارهای نرم‌افزاری به استفادهٔ واقعی است.", en: "AITAZ is a digital product studio and a connected set of services. Its work focuses on understanding problems, shaping user experience and bringing useful software into real-world use." }, image: "project-aitaz.webp", color: "#b8a4ff", repo: "https://github.com/shayan1928/aitaz", live: "https://aitaz.ir/", focus: { fa: ["طراحی محصول و تجربهٔ کاربری", "وب‌سایت و پنل متصل", "هماهنگی مسیر ایده تا انتشار"], en: ["Product and user-experience design", "Website and connected web panel", "Coordinating the path from idea to release"] } },
  { slug: "porsdade", title: { fa: "پرس‌داده", en: "Porsdade" }, category: { fa: "فرم و پژوهش", en: "Forms and research" }, summary: { fa: "پلتفرم فارسی برای ساخت پرسش‌نامه، فرم و آزمون.", en: "A Persian platform for creating surveys, forms and quizzes." }, description: { fa: "پرس‌داده مسیر ساخت و ارائهٔ پرسش‌نامه، فرم و آزمون را در یک تجربهٔ فارسی گرد هم می‌آورد و برای استفاده‌های پژوهشی و کسب‌وکاری طراحی شده است.", en: "Porsdade brings survey, form and quiz creation into one Persian-first experience for research and business use." }, image: "project-porsdade.webp", color: "#f2b46b", repo: "https://github.com/shayan1928/porsdade", focus: { fa: ["ساخت فرم و آزمون فارسی", "مسیر جمع‌آوری پاسخ‌ها", "نمایش و استفاده از داده‌ها"], en: ["Persian form and quiz creation", "Response-collection flows", "Presenting and using collected data"] } },
  { slug: "dokan", title: { fa: "دکان", en: "Dokan" }, category: { fa: "تجارت دیجیتال", en: "Digital commerce" }, summary: { fa: "ویترین فارسی برای فروشنده‌ها، محصولات و تعامل تجاری.", en: "A Persian storefront for merchants, products and business interactions." }, description: { fa: "دکان ویترین دیجیتال فارسی برای معرفی فروشنده و محصول است. معرفی عمومی پروژه به کاتالوگ محصول، پروفایل فروشنده، مسیرهای معامله و همراه تلگرامی اشاره می‌کند.", en: "Dokan is a Persian digital storefront for merchants and products. Its public project overview describes product catalogs, merchant profiles, trade workflows and a Telegram companion." }, image: "project-dokan.webp", color: "#89d1bd", repo: "https://github.com/shayan1928/dokan", live: "https://dokan.info/", focus: { fa: ["پروفایل و کارت معرفی فروشنده", "نمایش محصول و کاتالوگ", "تعامل‌های تجاری و همراه تلگرامی"], en: ["Merchant profiles and cards", "Product listings and catalogs", "Business workflows and a Telegram companion"] } },
  { slug: "ad-hoshmand-bot", title: { fa: "دستیار هوشمند کانال", en: "AI Channel Assistant" }, category: { fa: "ابزار محتوای تلگرام", en: "Telegram content tools" }, summary: { fa: "گردآوری محتوا، بازنویسی هوشمند، پیش‌نویس و گردش انتشار.", en: "Content sourcing, AI-assisted rewriting, drafts and publishing workflows." }, description: { fa: "این دستیار تلگرام برای کمک به مدیریت محتوای کانال طراحی شده است؛ از دریافت منابع و آماده‌سازی پیش‌نویس تا بازنویسی و پیگیری گردش انتشار.", en: "This Telegram assistant supports channel-content workflows, from collecting sources and preparing drafts to AI-assisted rewriting and publication management." }, image: "project-channel-assistant.webp", color: "#7fc3ff", repo: "https://github.com/shayan1928/ad-hoshmand-bot", focus: { fa: ["مدیریت منابع محتوا", "بازنویسی و آماده‌سازی پیش‌نویس", "گردش کار انتشار و پنل وب"], en: ["Content-source management", "Rewriting and draft preparation", "Publishing workflows and a web panel"] } },
  { slug: "telegram-exchange-bot", title: { fa: "ربات تبادل تلگرام", en: "Telegram Exchange Bot" }, category: { fa: "ابزار مدیریت کانال", en: "Channel management" }, summary: { fa: "مدیریت کانال، پیشنهادهای همکاری، اعتبار و پشتیبانی.", en: "Channel management, collaboration offers, credits and support." }, description: { fa: "ربات و ابزار مدیریت همکاری میان کانال‌ها. معرفی عمومی آن شامل مدیریت کانال و بنر، پیشنهادهای تبادل، اعتبار، اشتراک و پشتیبانی است.", en: "A bot and toolkit for collaboration between Telegram channels. Its public overview includes channel and banner management, exchange offers, credits, subscriptions and support." }, image: "project-exchange-bot.webp", color: "#efa5c5", repo: "https://github.com/shayan1928/telegram-exchange-bot", focus: { fa: ["مدیریت کانال و بنر", "پیشنهاد و پیگیری تبادل", "اعتبار، اشتراک و پشتیبانی"], en: ["Channel and banner management", "Exchange offers and follow-up", "Credits, subscriptions and support"] } }
];

const ui: Record<Language, UiBundle> = {
  fa: {
    nav: [["خانه", "index.html"], ["دربارهٔ من", "about.html"], ["پروژه‌ها", "projects.html"], ["نوشتار و پژوهش", "research.html"], ["طراحی", "design.html"], ["پروژه‌های دانشجویی", "student-work.html"]],
    contact: "گفتگو با من", footer: "ساخته‌شده با فکر، مهندسی و توجه به جزئیات.", place: "مشهد · وکیل‌آباد", language: "EN",
    role: "دانشجوی مهندسی کامپیوتر · توسعه‌دهنده و مدیر محصول", view: "دیدن پروژه‌ها", about: "بیشتر دربارهٔ من", github: "گیت‌هاب",
    live: "مشاهدهٔ محصول", overview: "صفحهٔ معرفی عمومی", details: "حوزه‌های پروژه",
    privacy: "بخشی از کدهای اجرایی پروژه‌ها خصوصی نگهداری می‌شود. این صفحه بر اطلاعات معرفی عمومی تکیه دارد.", back: "بازگشت به پروژه‌ها",
    upcoming: "این بخش برای نمونه‌کارهای تکمیلی آماده شده است. عنوان‌ها، تصویرها و توضیحات پس از انتخاب نمونه‌ها اضافه می‌شوند.",
    titleHome: "شایان عسکری | مهندسی نرم‌افزار، طراحی محصول و پژوهش", descHome: "پرتفولیوی شایان عسکری، دانشجوی مهندسی کامپیوتر، توسعه‌دهنده و مدیر محصول در آیتاز.",
    hello: "سلام، من شایانم", line1: "ایده‌ها را", line2: "به محصول تبدیل می‌کنم.",
    hero: "دانشجوی مهندسی کامپیوتر و سازندهٔ محصولات دیجیتال. از طراحی تجربه و ساخت وب تا ربات‌های تلگرام، اتوماسیون و کارهای پژوهشی.",
    selected: "پروژه‌های منتخب", selectedBody: "چند محصول و ابزار که برای حل مسئله‌های واقعی شکل گرفته‌اند.",
    disciplines: "چند مسیر، یک نگاه محصولی", disciplineIntro: "فعالیت من فقط به کدنویسی محدود نمی‌شود؛ از طراحی تا تحقیق و روایت فنی را به هم وصل می‌کنم.",
    engineering: "مهندسی و محصول", engineeringText: "ساخت وب‌سایت، پنل، ابزار و ربات با تمرکز بر کاربرد واقعی.",
    visual: "طراحی بصری", visualText: "هویت، تصویرسازی و طراحی گرافیکی در کنار تجربهٔ دیجیتال.",
    research: "نوشتار و پژوهش", researchText: "مقاله‌های فنی و پژوهش‌محور، خلاصه‌سازی و بیان روشن ایده‌ها.",
    student: "پروژه‌های دانشجویی", studentText: "جایگاهی برای پروژه‌های مهندسی کامپیوتر، تمرین‌ها و آزمایش‌های منتخب.",
    futureTitle: "پرونده‌های بیشتر در راه‌اند", futureText: "این نسخه با پروژه‌های عمومی فعلی آماده شده است. نمونه‌های طراحی، مقاله‌ها و کارهای دانشجویی پس از انتخاب و ارسالشان به اینجا اضافه می‌شوند.",
    location: "مستقر در مشهد، وکیل‌آباد", focus: "چیزهایی که می‌سازم", openTelegram: "پیام در تلگرام", noPhone: "برای ارتباط مستقیم از تلگرام استفاده کن.",
    aboutTitle: "از ایدهٔ روشن تا تجربهٔ قابل استفاده.",
    intro: "من شایان عسکری هستم؛ دانشجوی مهندسی کامپیوتر، بنیان‌گذار و توسعه‌دهندهٔ اصلی آیتاز. در کنار ساخت وب‌سایت، ابزار و ربات، روی طراحی محصول، مدیریت مسیر اجرا، طراحی بصری و نگارش فنی و پژوهش‌محور کار می‌کنم.",
    approach: "محصول خوب از فهم مسئله شروع می‌شود؛ بعد نوبت ساخت تجربه‌ای روشن، اجرای قابل نگهداری و بهبود بر پایهٔ بازخورد است.",
    areas: ["مهندسی نرم‌افزار و وب", "طراحی محصول و تجربهٔ کاربری", "ربات تلگرام و اتوماسیون", "طراحی گرافیک و هویت بصری", "نگارش فنی و مقاله‌های پژوهش‌محور"],
    sectionLead: "این بخش برای نمونه‌کارهای منتخب آماده است.", contactText: "برای همکاری، پرسش یا آشنایی با پروژه‌ها پیام بده.",
    projectTitle: "هر پروژه، یک مسئله و یک مسیر ساخت.", projectIntro: "این مجموعه بر پایهٔ معرفی‌های عمومی موجود چیده شده؛ جزئیات و نمونه‌های تکمیلی با دریافت فایل‌های منتخب به هر صفحه افزوده می‌شوند.",
    researchTitle: "نوشتار، پژوهش و ایده‌های قابل استفاده.", researchIntro: "مقاله‌های علمی و فنی، پروژه‌های نوشتاری و یادداشت‌های پژوهش‌محور در این بخش دسته‌بندی می‌شوند.",
    designTitle: "طراحی بصری در کنار مهندسی محصول.", designIntro: "این فضا برای هویت بصری، طراحی گرافیک و نمونه‌های تصویری مستقل آماده است.",
    studentTitle: "یادگیری مهندسی با ساختن.", studentIntro: "پروژه‌های دانشجویی مهندسی کامپیوتر، تمرین‌های کاربردی و آزمایش‌های منتخب در اینجا قرار می‌گیرند.",
    next: "نمونه‌ها به‌زودی", ctaTitle: "ایده‌ای برای ساختن داری؟", ctaText: "بیایید دربارهٔ مسئله و مسیر مناسب برای حل آن گفتگو کنیم.",
    roleAitaz: "بنیان‌گذار و توسعه‌دهندهٔ اصلی آیتاز", brand: "شایان عسکری", readMore: "جزئیات پروژه", projects: "پروژه‌ها", writing: "نوشتار و پژوهش", design: "طراحی بصری", together: "ترکیب مهندسی و نگاه محصولی", visualTag: "طراحی · ساخت · یادگیری"
  },
  en: {
    nav: [["Home", "index.html"], ["About", "about.html"], ["Projects", "projects.html"], ["Writing & Research", "research.html"], ["Visual Design", "design.html"], ["Student Work", "student-work.html"]],
    contact: "Get in touch", footer: "Built with clear thinking, engineering and attention to detail.", place: "Mashhad · Vakilabad, Iran", language: "فا",
    role: "Computer Engineering Student · Developer & Product Builder", view: "Explore projects", about: "More about me", github: "GitHub",
    live: "Visit product", overview: "Public project overview", details: "Project focus",
    privacy: "Some implementation source is kept private. This page is based on public project information.", back: "Back to projects",
    upcoming: "This section is ready for selected work. Titles, images and descriptions will be added after the examples are selected.",
    titleHome: "Shayan Askari | Software Engineering, Product Design & Research", descHome: "Portfolio of Shayan Askari, computer engineering student, developer and product builder at AITAZ.",
    hello: "Hello, I’m Shayan", line1: "I turn ideas", line2: "into useful products.",
    hero: "A computer engineering student building digital products. From user experience and web development to Telegram bots, automation and research work.",
    selected: "Selected projects", selectedBody: "A few products and tools shaped around real-world problems.",
    disciplines: "Different disciplines, one product mindset", disciplineIntro: "My work reaches beyond code, connecting design, research and clear technical storytelling.",
    engineering: "Engineering & Product", engineeringText: "Websites, dashboards, tools and bots focused on practical use.",
    visual: "Visual Design", visualText: "Identity, illustration and graphic design alongside digital experiences.",
    research: "Writing & Research", researchText: "Technical and research-focused articles, synthesis and clear communication.",
    student: "Student Work", studentText: "A home for selected computer engineering projects, exercises and experiments.",
    futureTitle: "More case studies are on the way", futureText: "This first release features current public projects. Design examples, articles and student work will be added as the selected materials arrive.",
    location: "Based in Mashhad, Vakilabad", focus: "What I build", openTelegram: "Message on Telegram", noPhone: "For direct contact, message me on Telegram.",
    aboutTitle: "From a clear idea to a useful experience.",
    intro: "I’m Shayan Askari, a computer engineering student and founder and lead developer at AITAZ. Alongside building websites, tools and bots, I work on product design, delivery leadership, visual design, technical writing and research-focused articles.",
    approach: "A useful product starts with understanding the problem, then shaping a clear experience, building maintainable software and improving it through feedback.",
    areas: ["Software and web engineering", "Product and user-experience design", "Telegram bots and automation", "Graphic design and visual identity", "Technical and research-focused writing"],
    sectionLead: "This section is ready for selected work.", contactText: "Reach out about collaboration, a question or a project.",
    projectTitle: "Every project begins with a problem and a path.", projectIntro: "This collection reflects existing public project overviews. More detailed case studies will be added as selected materials become available.",
    researchTitle: "Writing, research and useful ideas.", researchIntro: "Scientific and technical articles, writing projects and research notes will be organized here.",
    designTitle: "Visual design alongside product engineering.", designIntro: "This space is ready for visual identity work, graphic design and independent visual projects.",
    studentTitle: "Learning engineering by building.", studentIntro: "Selected computer engineering projects, practical exercises and experiments will live here.",
    next: "Selected examples coming soon", ctaTitle: "Have an idea to build?", ctaText: "Let’s talk through the problem and find a thoughtful way forward.",
    roleAitaz: "Founder & Lead Developer at AITAZ", brand: "Shayan Askari", readMore: "Project details", projects: "Projects", writing: "Writing & Research", design: "Visual Design", together: "Engineering with a product mindset", visualTag: "Design · Build · Learn"
  }
} as const;

function esc(value: string): string { return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
function pageFile(lang: Language, file: string): string { return (lang === "en" ? "en-" : "") + file; }
function asset(name: string): string { return "./" + name; }

function renderHeader(lang: Language, active: string, alternatePage: string = active): string {
  const t = ui[lang];
  const links = t.nav.map(function (entry) {
    const current = entry[1] === active ? " aria-current='page'" : "";
    return "<a href='./" + pageFile(lang, entry[1]) + "'" + current + ">" + entry[0] + "</a>";
  }).join("");
  const alternate = pageFile(lang === "fa" ? "en" : "fa", alternatePage);
  return "<a class='skip-link' href='#main'>" + (lang === "fa" ? "رفتن به محتوا" : "Skip to content") + "</a>" +
    "<header class='site-header'><div class='header-inner'><a class='brand' href='./" + pageFile(lang, "index.html") + "' aria-label='" + t.brand + "'><span class='brand-mark'>SA<span>↗</span></span><span class='brand-name'>" + (lang === "fa" ? "شایان عسکری" : "SHAYAN ASKARI") + "<small>DESIGN · ENGINEERING · IDEAS</small></span></a>" +
    "<nav class='main-nav' aria-label='" + (lang === "fa" ? "منوی اصلی" : "Main navigation") + "'>" + links + "</nav>" +
    "<div class='header-actions'><button class='theme-toggle' type='button' data-theme-toggle data-label-light='" + (lang === "fa" ? "تغییر به تم روشن" : "Switch to light theme") + "' data-label-dark='" + (lang === "fa" ? "تغییر به تم تیره" : "Switch to dark theme") + "' aria-label='" + (lang === "fa" ? "تغییر تم روشن و تیره" : "Toggle light and dark theme") + "' title='" + (lang === "fa" ? "تغییر تم روشن و تیره" : "Toggle light and dark theme") + "'><span aria-hidden='true'>◐</span></button><a class='language-switch' href='./" + alternate + "' hreflang='" + (lang === "fa" ? "en" : "fa") + "' lang='" + (lang === "fa" ? "en" : "fa") + "'>" + t.language + "</a><a class='header-cta' href='https://t.me/Shayan_Top' target='_blank' rel='noopener noreferrer'>" + t.contact + " <span aria-hidden='true'>↗</span></a></div>" +
    "<details class='mobile-menu'><summary aria-label='" + (lang === "fa" ? "باز کردن منو" : "Open menu") + "'><span></span><span></span><span class='visually-hidden'>" + (lang === "fa" ? "منو" : "Menu") + "</span></summary><nav class='mobile-nav'>" + links + "<a href='https://t.me/Shayan_Top' target='_blank' rel='noopener noreferrer'>" + t.contact + " ↗</a></nav></details></div></header>";
}

function renderFooter(lang: Language): string {
  const t = ui[lang];
  return "<footer class='site-footer'><div class='footer-top wrap'><div><a class='footer-brand' href='./" + pageFile(lang, "index.html") + "'>SA<span>↗</span></a><p>" + t.footer + "</p></div><div class='footer-links'><a href='https://github.com/shayan1928' target='_blank' rel='noopener noreferrer'>GitHub ↗</a><a href='https://t.me/Shayan_Top' target='_blank' rel='noopener noreferrer'>Telegram ↗</a><a href='https://aitaz.ir/' target='_blank' rel='noopener noreferrer'>AITAZ ↗</a><span>" + t.place + "</span></div></div><div class='footer-bottom wrap'><span>© 2026 Shayan Askari</span><span>" + t.role + "</span></div></footer>";
}

function renderDocument(lang: Language, filename: string, title: string, description: string, active: string, body: string, image: string, alternatePage: string = active): string {
  const direction = lang === "fa" ? "rtl" : "ltr";
  const canonical = siteUrl + "/" + (filename === "index.html" ? "" : filename);
  const alternate = pageFile(lang === "fa" ? "en" : "fa", alternatePage);
  return "<!doctype html><html lang='" + lang + "' dir='" + direction + "'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><meta name='theme-color' content='#111713'><meta name='description' content='" + esc(description) + "'><title>" + esc(title) + "</title><link rel='canonical' href='" + canonical + "'><link rel='alternate' hreflang='" + (lang === "fa" ? "en" : "fa") + "' href='" + siteUrl + "/" + alternate + "'><link rel='alternate' hreflang='x-default' href='" + siteUrl + "/index.html'><link rel='icon' href='./favicon.svg' type='image/svg+xml'><link rel='preload' href='./vazirmatn.woff2' as='font' type='font/woff2' crossorigin><script>try{document.documentElement.dataset.theme=localStorage.getItem('shayan-theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')}catch(e){document.documentElement.dataset.theme='dark'}</script><link rel='stylesheet' href='./styles.css'><script src='./theme.js' defer></script><meta property='og:type' content='website'><meta property='og:site_name' content='Shayan Askari'><meta property='og:title' content='" + esc(title) + "'><meta property='og:description' content='" + esc(description) + "'><meta property='og:url' content='" + canonical + "'><meta property='og:image' content='" + siteUrl + "/" + image + "'><meta name='twitter:card' content='summary_large_image'></head><body class='lang-" + lang + "'>" + renderHeader(lang, active, alternatePage) + body + renderFooter(lang) + "</body></html>";
}

function renderProjectCard(project: Project, lang: Language, index: number): string {
  const t = ui[lang];
  const detail = pageFile(lang, "project-" + project.slug + ".html");
  return "<article class='project-card' style='--project-accent:" + project.color + "'><a class='project-image' href='./" + detail + "' aria-label='" + esc(project.title[lang]) + " — " + t.readMore + "'><img src='" + asset(project.image) + "' alt='" + esc(project.title[lang]) + "' loading='lazy'><span class='project-index'>0" + (index + 1) + "</span><span class='project-category'>" + esc(project.category[lang]) + "</span></a><div class='project-info'><div><p class='eyebrow'>" + (lang === "fa" ? "پروندهٔ منتخب" : "SELECTED CASE") + " · 0" + (index + 1) + "</p><h3><a href='./" + detail + "'>" + esc(project.title[lang]) + "</a></h3><p class='project-summary'>" + esc(project.summary[lang]) + "</p></div><a class='card-arrow' href='./" + detail + "' aria-label='" + t.readMore + "'>↗</a></div></article>";
}

function renderProjectCardLegacy(project: Project, lang: Language, index: number): string {
  return "<article class='project-card' style='--project-accent:" + project.color + "'><a class='project-image' href='./" + pageFile(lang, "project-" + project.slug + ".html") + "' aria-label='" + esc(project.title[lang]) + " — " + ui[lang].readMore + "'><img src='" + asset(project.image) + "' alt='" + esc(project.title[lang]) + "' loading='lazy'><span class='project-index'>0" + (index + 1) + "</span><span class='image-arrow' aria-hidden='true'>↗</span></a><div class='project-info'><p class='eyebrow'>" + esc(project.category[lang]) + "</p><h3><a href='./" + pageFile(lang, "project-" + project.slug + ".html") + "'>" + esc(project.title[lang]) + "</a></h3><p class='project-summary'>" + esc(project.summary[lang]) + "</p><a class='text-link' href='./" + pageFile(lang, "project-" + project.slug + ".html") + "'>" + ui[lang].readMore + " <span aria-hidden='true'>↗</span></a></div></article>";
}

function renderProjectDetail(project: Project, lang: Language): string {
  const t = ui[lang];
  const bullets = project.focus[lang].map(function (item) { return "<li><span class='bullet-dot'></span>" + esc(item) + "</li>"; }).join("");
  const external = "<a class='button button-primary' href='" + project.repo + "' target='_blank' rel='noopener noreferrer'>" + t.overview + " <span aria-hidden='true'>↗</span></a>" + (project.live ? "<a class='button button-quiet' href='" + project.live + "' target='_blank' rel='noopener noreferrer'>" + t.live + " <span aria-hidden='true'>↗</span></a>" : "");
  return "<main id='main'><section class='project-detail-hero wrap' style='--project-accent:" + project.color + "'><a class='back-link' href='./" + pageFile(lang, "projects.html") + "'>← " + t.back + "</a><div class='detail-grid'><div class='detail-copy'><p class='eyebrow'><span class='eyebrow-dot'></span>" + esc(project.category[lang]) + "</p><h1>" + esc(project.title[lang]) + "</h1><p class='detail-lead'>" + esc(project.description[lang]) + "</p><div class='button-row'>" + external + "</div><div class='privacy-note'><span class='note-icon'>✳</span><p>" + t.privacy + "</p></div></div><figure class='detail-art'><img src='" + asset(project.image) + "' alt='" + esc(project.title[lang]) + " project artwork' fetchpriority='high'><figcaption>" + esc(project.title[lang]) + " · " + esc(project.category[lang]) + "</figcaption></figure></div></section><section class='wrap detail-focus'><div class='section-heading'><p class='eyebrow'>" + t.focus + "</p><h2>" + t.details + "</h2></div><ul class='focus-list'>" + bullets + "</ul></section><section class='wrap mini-cta'><div><p class='eyebrow'>" + (lang === "fa" ? "نمونه‌های بیشتر" : "More case studies") + "</p><h2>" + t.futureTitle + "</h2><p>" + t.futureText + "</p></div><a class='button button-outline' href='./" + pageFile(lang, "projects.html") + "'>" + t.back + " <span aria-hidden='true'>↗</span></a></section></main>";
}

function renderHome(lang: Language): string {
  const t = ui[lang];
  const featureCards = projects.map(function (project, index) { return renderProjectCard(project, lang, index); }).join("");
  const disciplines = [
    { title: t.engineering, text: t.engineeringText, href: "projects.html", number: "01", icon: "⌘" },
    { title: t.visual, text: t.visualText, href: "design.html", number: "02", icon: "◒" },
    { title: t.research, text: t.researchText, href: "research.html", number: "03", icon: "⌁" },
    { title: t.student, text: t.studentText, href: "student-work.html", number: "04", icon: "✳" }
  ].map(function (item) {
    return "<a class='discipline-card' href='./" + pageFile(lang, item.href) + "'><span class='discipline-top'><span>" + item.number + "</span><span class='discipline-icon' aria-hidden='true'>" + item.icon + "</span></span><h3>" + item.title + "</h3><p>" + item.text + "</p><span class='card-arrow' aria-hidden='true'>↗</span></a>";
  }).join("");
  const hero = "<section class='hero wrap'><div class='hero-copy'><p class='eyebrow hero-eyebrow'><span class='eyebrow-dot'></span>" + t.hello + " <span class='hero-location'>/ " + t.location + "</span></p><h1><span>" + t.line1 + "</span><br><em>" + t.line2 + "</em></h1><p class='hero-lead'>" + t.hero + "</p><div class='hero-tags'><span>" + t.role + "</span><span>" + t.roleAitaz + "</span></div><div class='button-row'><a class='button button-primary' href='./" + pageFile(lang, "projects.html") + "'>" + t.view + " <span aria-hidden='true'>↗</span></a><a class='button button-quiet' href='./" + pageFile(lang, "about.html") + "'>" + t.about + "</a></div></div><div class='hero-visual'><div class='visual-topline'><span>SHA / 01</span><span>" + t.visualTag + "</span></div><div class='portrait-wrap'><div class='portrait-ring'></div><div class='portrait-image'><img src='./avatar.webp' alt='" + (lang === "fa" ? "پرترهٔ شایان عسکری" : "Portrait of Shayan Askari") + "' fetchpriority='high'></div><div class='portrait-stamp'><span>SHAYAN</span><b>ASKARI</b><small>" + (lang === "fa" ? "مهندسی × محصول" : "ENGINEERING × PRODUCT") + "</small></div><div class='orbit orbit-a'></div><div class='orbit orbit-b'></div></div><div class='visual-caption'><span>" + t.role + "</span><span class='status-dot'>●</span></div></div></section>";
  const highlights = "<section class='discipline-section wrap'><div class='section-heading'><p class='eyebrow'>" + (lang === "fa" ? "زمینه‌های فعالیت" : "Areas of practice") + "</p><h2>" + t.disciplines + "</h2><p>" + t.disciplineIntro + "</p></div><div class='discipline-grid'>" + disciplines + "</div></section>";
  const work = "<section class='work-section'><div class='wrap'><div class='section-heading section-heading-row'><div><p class='eyebrow'>" + (lang === "fa" ? "از میز کار" : "From the workbench") + "</p><h2>" + t.selected + "</h2><p>" + t.selectedBody + "</p></div><a class='text-link' href='./" + pageFile(lang, "projects.html") + "'>" + t.projects + " <span aria-hidden='true'>↗</span></a></div><div class='project-grid'>" + featureCards + "</div></div></section>";
  const future = "<section class='wrap future-panel'><div class='future-mark' aria-hidden='true'><span>S</span><i></i><b>A</b></div><div><p class='eyebrow'>" + (lang === "fa" ? "نسخهٔ نخست" : "First release") + "</p><h2>" + t.futureTitle + "</h2><p>" + t.futureText + "</p><div class='future-links'><a href='./" + pageFile(lang, "research.html") + "'>" + t.writing + " ↗</a><a href='./" + pageFile(lang, "design.html") + "'>" + t.design + " ↗</a><a href='./" + pageFile(lang, "student-work.html") + "'>" + t.student + " ↗</a></div></div></section>";
  const contact = "<section class='wrap contact-strip'><div><p class='eyebrow'>" + (lang === "fa" ? "در دسترس برای گفتگو" : "Open to a conversation") + "</p><h2>" + t.ctaTitle + "</h2><p>" + t.ctaText + "</p></div><a class='round-cta' href='https://t.me/Shayan_Top' target='_blank' rel='noopener noreferrer' aria-label='" + t.openTelegram + "'>↗</a></section>";
  return "<main id='main'>" + hero + highlights + work + future + contact + "</main>";
}

function renderHomeEditorial(lang: Language): string {
  const t = ui[lang];
  const cards = projects.map(function (project, index) { return renderProjectCard(project, lang, index); }).join("");
  const disciplines = [
    { title: t.engineering, text: t.engineeringText, href: "projects.html", number: "01", icon: "⌘" },
    { title: t.visual, text: t.visualText, href: "design.html", number: "02", icon: "◒" },
    { title: t.research, text: t.researchText, href: "research.html", number: "03", icon: "⌁" },
    { title: t.student, text: t.studentText, href: "student-work.html", number: "04", icon: "✳" }
  ].map(function (item) {
    return "<a class='discipline-card' href='./" + pageFile(lang, item.href) + "'><span class='discipline-top'><span>" + item.number + " / " + (lang === "fa" ? "حوزه" : "FIELD") + "</span><span class='discipline-icon' aria-hidden='true'>" + item.icon + "</span></span><h3>" + item.title + "</h3><p>" + item.text + "</p><span class='discipline-link'>" + (lang === "fa" ? "بیشتر بدان" : "EXPLORE") + " ↗</span></a>";
  }).join("");
  const hero = "<section class='hero wrap'><div class='hero-copy'><div class='hero-meta'><p class='eyebrow'><span class='eyebrow-dot'></span>" + t.hello + "</p><span class='hero-location'>" + t.location + "</span></div><h1><span>" + t.line1 + "</span><em>" + t.line2 + "</em></h1><p class='hero-lead'>" + t.hero + "</p><div class='hero-bottom'><div class='button-row'><a class='button button-primary' href='./" + pageFile(lang, "projects.html") + "'>" + t.view + " <span aria-hidden='true'>↗</span></a><a class='button button-quiet' href='./" + pageFile(lang, "about.html") + "'>" + t.about + "</a></div><p class='hero-note'>" + t.role + "<br><span>" + t.roleAitaz + "</span></p></div></div><div class='hero-art'><div class='art-grid'></div><span class='art-index'>SHA / 01</span><div class='art-orbit art-orbit-one'></div><div class='art-orbit art-orbit-two'></div><div class='art-image'><img src='./avatar.webp' alt='" + (lang === "fa" ? "پرترهٔ شایان عسکری" : "Portrait of Shayan Askari") + "' fetchpriority='high'></div><div class='art-sticker'><span>SHAYAN</span><b>ASKARI</b><small>" + (lang === "fa" ? "دانشجو · سازنده · طراح" : "STUDENT · BUILDER · DESIGNER") + "</small></div><div class='art-caption'><span>" + t.visualTag + "</span><span>SHA / 2026</span></div></div><div class='hero-foot'><span>" + (lang === "fa" ? "پایین برو" : "SCROLL TO EXPLORE") + " ↓</span><span>COMPUTER ENGINEERING · 01—04</span></div></section>";
  const fields = "<section class='discipline-section wrap'><div class='section-heading'><div><p class='eyebrow'><span class='eyebrow-dot'></span>" + (lang === "fa" ? "چهار مسیر، یک نگاه" : "FOUR DISCIPLINES, ONE PERSPECTIVE") + "</p><h2>" + t.disciplines + "</h2></div><p>" + t.disciplineIntro + "</p></div><div class='discipline-grid'>" + disciplines + "</div></section>";
  const work = "<section class='work-section'><div class='wrap'><div class='section-heading section-heading-row'><div><p class='eyebrow'><span class='eyebrow-dot'></span>" + (lang === "fa" ? "گزیدهٔ کارها" : "A SELECTION OF WORK") + "</p><h2>" + t.selected + "</h2><p>" + t.selectedBody + "</p></div><a class='text-link' href='./" + pageFile(lang, "projects.html") + "'>" + t.projects + " ↗</a></div><div class='project-grid'>" + cards + "</div></div></section>";
  const future = "<section class='wrap future-panel'><div class='future-mark' aria-hidden='true'>SA<i></i></div><div><p class='eyebrow'><span class='eyebrow-dot'></span>" + (lang === "fa" ? "فضا برای ادامه" : "ROOM TO GROW") + "</p><h2>" + t.futureTitle + "</h2><p>" + t.futureText + "</p><div class='future-links'><a href='./" + pageFile(lang, "research.html") + "'>" + t.writing + " ↗</a><a href='./" + pageFile(lang, "design.html") + "'>" + t.design + " ↗</a><a href='./" + pageFile(lang, "student-work.html") + "'>" + t.student + " ↗</a></div></div></section>";
  const contact = "<section class='contact-section'><div class='wrap contact-strip'><div><p class='eyebrow'><span class='eyebrow-dot'></span>" + (lang === "fa" ? "یک نقطهٔ شروع" : "A GOOD PLACE TO START") + "</p><h2>" + t.ctaTitle + "</h2><p>" + t.ctaText + "</p></div><a class='round-cta' href='https://t.me/Shayan_Top' target='_blank' rel='noopener noreferrer' aria-label='" + t.openTelegram + "'>↗</a></div></section>";
  return "<main id='main'>" + hero + fields + work + future + contact + "</main>";
}

function renderAbout(lang: Language): string {
  const t = ui[lang];
  const areaList = (t.areas as string[]).map(function (area: string, index: number) { return "<li><span>0" + (index + 1) + "</span>" + area + "</li>"; }).join("");
  const body = "<main id='main'><section class='page-intro wrap'><p class='eyebrow'><span class='eyebrow-dot'></span>" + (lang === "fa" ? "دربارهٔ من" : "About me") + "</p><h1>" + t.aboutTitle + "</h1><p class='page-lead'>" + t.intro + "</p></section><section class='about-layout wrap'><figure class='about-portrait'><img src='./avatar.webp' alt='" + (lang === "fa" ? "شایان عسکری" : "Shayan Askari") + "' loading='lazy'><figcaption><span>" + t.place + "</span><span>" + (lang === "fa" ? "مهندسی کامپیوتر" : "Computer Engineering") + "</span></figcaption></figure><div class='about-story'><p class='eyebrow'>" + (lang === "fa" ? "دربارهٔ مسیر" : "The approach") + "</p><h2>" + t.together + "</h2><p>" + t.approach + "</p><div class='role-card'><span class='role-mark'>A</span><div><b>AITAZ</b><span>" + t.roleAitaz + "</span></div></div><h3>" + t.focus + "</h3><ul class='numbered-list'>" + areaList + "</ul></div></section><section class='wrap contact-strip about-contact'><div><p class='eyebrow'>" + (lang === "fa" ? "ارتباط" : "Contact") + "</p><h2>" + t.contact + "</h2><p>" + t.contactText + "</p><p class='muted-small'>" + t.noPhone + "</p></div><a class='round-cta' href='https://t.me/Shayan_Top' target='_blank' rel='noopener noreferrer' aria-label='" + t.openTelegram + "'>↗</a></section></main>";
  return body;
}

function renderProjects(lang: Language): string {
  const t = ui[lang];
  const cards = projects.map(function (project, index) { return renderProjectCard(project, lang, index); }).join("");
  return "<main id='main'><section class='page-intro wrap'><p class='eyebrow'><span class='eyebrow-dot'></span>" + t.projects + "</p><h1>" + t.projectTitle + "</h1><p class='page-lead'>" + t.projectIntro + "</p></section><section class='wrap projects-page-grid'><div class='project-grid project-grid-all'>" + cards + "</div></section><section class='wrap mini-cta'><div><p class='eyebrow'>" + (lang === "fa" ? "نمونه‌های تکمیلی" : "More examples") + "</p><h2>" + t.futureTitle + "</h2><p>" + t.futureText + "</p></div><a class='button button-outline' href='https://github.com/shayan1928' target='_blank' rel='noopener noreferrer'>" + t.github + " <span aria-hidden='true'>↗</span></a></section></main>";
}

function renderComingSoon(lang: Language, kind: "research" | "design" | "student-work"): string {
  const t = ui[lang];
  const title = kind === "research" ? t.researchTitle : kind === "design" ? t.designTitle : t.studentTitle;
  const intro = kind === "research" ? t.researchIntro : kind === "design" ? t.designIntro : t.studentIntro;
  const eyebrow = kind === "research" ? t.research : kind === "design" ? t.visual : t.student;
  const list = kind === "research"
    ? (lang === "fa" ? ["مقاله‌های علمی و پژوهش‌محور", "یادداشت‌های فنی", "مرور و روایت ایده‌ها"] : ["Scientific and research-focused articles", "Technical notes", "Idea reviews and explainers"])
    : kind === "design"
      ? (lang === "fa" ? ["هویت بصری و نشان", "طراحی گرافیک", "تصویرسازی و آثار دیجیتال"] : ["Visual identity and marks", "Graphic design", "Illustration and digital artwork"])
      : (lang === "fa" ? ["پروژه‌های درسی منتخب", "تمرین‌های مهندسی", "آزمایش‌ها و نمونه‌های اولیه"] : ["Selected course projects", "Engineering exercises", "Experiments and prototypes"]);
  const cards = list.map(function (item, index) {
    return "<article class='upcoming-card'><span class='upcoming-number'>0" + (index + 1) + "</span><span class='upcoming-symbol' aria-hidden='true'>" + ["✳", "⌁", "◒"][index] + "</span><h2>" + item + "</h2><p>" + t.sectionLead + "</p></article>";
  }).join("");
  return "<main id='main'><section class='page-intro wrap'><p class='eyebrow'><span class='eyebrow-dot'></span>" + eyebrow + "</p><h1>" + title + "</h1><p class='page-lead'>" + intro + "</p></section><section class='wrap upcoming-grid'>" + cards + "</section><section class='wrap upcoming-note'><div class='note-icon'>✳</div><div><p class='eyebrow'>" + t.next + "</p><p>" + t.upcoming + "</p></div></section><section class='wrap mini-cta'><div><p class='eyebrow'>" + (lang === "fa" ? "بخش‌های دیگر" : "Explore more") + "</p><h2>" + t.disciplines + "</h2><p>" + t.disciplineIntro + "</p></div><a class='button button-outline' href='./" + pageFile(lang, "projects.html") + "'>" + t.projects + " ↗</a></section></main>";
}

async function build(): Promise<void> {
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  const assets: Array<[string, string]> = [
    ["source-avatar.webp", "avatar.webp"],
    ["source-aitaz.webp", "project-aitaz.webp"],
    ["source-porsdade.webp", "project-porsdade.webp"],
    ["source-dokan.webp", "project-dokan.webp"],
    ["source-channel-assistant.webp", "project-channel-assistant.webp"],
    ["source-exchange-bot.webp", "project-exchange-bot.webp"],
    ["source-vazirmatn.woff2", "vazirmatn.woff2"]
  ];
  await Promise.all(assets.map(function (item) { return copyFile(path.join(root, item[0]), path.join(out, item[1])); }));
  await copyFile(path.join(root, "studio.css"), path.join(out, "styles.css"));
  await copyFile(path.join(root, "theme.js"), path.join(out, "theme.js"));

  const pages: Array<{ lang: Language; file: string; title: string; description: string; active: string; body: string; image: string; alternate?: string }> = [];
  for (const lang of ["fa", "en"] as const) {
    const t = ui[lang];
    pages.push({ lang: lang, file: pageFile(lang, "index.html"), title: t.titleHome, description: t.descHome, active: "index.html", body: renderHomeEditorial(lang), image: "avatar.webp" });
    pages.push({ lang: lang, file: pageFile(lang, "about.html"), title: (lang === "fa" ? "دربارهٔ من | " : "About | ") + "Shayan Askari", description: t.intro, active: "about.html", body: renderAbout(lang), image: "avatar.webp" });
    pages.push({ lang: lang, file: pageFile(lang, "projects.html"), title: (lang === "fa" ? "پروژه‌ها | " : "Projects | ") + "Shayan Askari", description: t.projectIntro, active: "projects.html", body: renderProjects(lang), image: "project-aitaz.webp" });
    pages.push({ lang: lang, file: pageFile(lang, "research.html"), title: (lang === "fa" ? "نوشتار و پژوهش | " : "Writing & Research | ") + "Shayan Askari", description: t.researchIntro, active: "research.html", body: renderComingSoon(lang, "research"), image: "avatar.webp" });
    pages.push({ lang: lang, file: pageFile(lang, "design.html"), title: (lang === "fa" ? "طراحی بصری | " : "Visual Design | ") + "Shayan Askari", description: t.designIntro, active: "design.html", body: renderComingSoon(lang, "design"), image: "avatar.webp" });
    pages.push({ lang: lang, file: pageFile(lang, "student-work.html"), title: (lang === "fa" ? "پروژه‌های دانشجویی | " : "Student Work | ") + "Shayan Askari", description: t.studentIntro, active: "student-work.html", body: renderComingSoon(lang, "student-work"), image: "avatar.webp" });
    for (const project of projects) {
      const filename = "project-" + project.slug + ".html";
      pages.push({ lang: lang, file: pageFile(lang, filename), title: project.title[lang] + " | Shayan Askari", description: project.summary[lang], active: "projects.html", body: renderProjectDetail(project, lang), image: project.image, alternate: filename });
    }
  }
  for (const page of pages) {
    const html = renderDocument(page.lang, page.file, page.title, page.description, page.active, page.body, page.image, page.alternate || page.active);
    await writeFile(path.join(out, page.file), html, "utf8");
  }

  const fa = ui.fa;
  const notFound = "<main id='main'><section class='page-intro wrap'><p class='eyebrow'>404 · " + (fa.language) + "</p><h1>" + (fa === undefined ? "" : "صفحه پیدا نشد") + "</h1><p class='page-lead'>" + "آدرس موردنظر پیدا نشد؛ از صفحهٔ اصلی دوباره شروع کن." + "</p><a class='button button-primary' href='./index.html'>بازگشت به خانه ↗</a></section></main>";
  await writeFile(path.join(out, "404.html"), renderDocument("fa", "404.html", "صفحه پیدا نشد | Shayan Askari", "صفحه موردنظر پیدا نشد.", "index.html", notFound, "avatar.webp"), "utf8");
  const urls = pages.map(function (page) { return "<url><loc>" + siteUrl + "/" + page.file + "</loc></url>"; }).join("");
  await writeFile(path.join(out, "sitemap.xml"), "<?xml version='1.0' encoding='UTF-8'?><urlset xmlns='http://www.sitemaps.org/schemas/sitemap/0.9'>" + urls + "</urlset>", "utf8");
  await writeFile(path.join(out, "robots.txt"), "User-agent: *\nAllow: /\nSitemap: " + siteUrl + "/sitemap.xml\n", "utf8");
  await writeFile(path.join(out, "_headers"), "/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n\n/*.webp\n  Cache-Control: public, max-age=31536000, immutable\n", "utf8");
  await writeFile(path.join(out, "favicon.svg"), "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='18' fill='#111713'/><path d='M16 47V17h8l16 19V17h8v30h-8L24 28v19z' fill='#c7f36a'/><circle cx='50' cy='14' r='4' fill='#ef866e'/></svg>", "utf8");
  await cp(out, root, { recursive: true, force: true });
  console.log("Built " + pages.length + " static pages and " + assets.length + " local assets in dist/ and mirrored them to the GitHub Pages root.");
}

build().catch(function (error: unknown) { console.error(error); process.exitCode = 1; });
