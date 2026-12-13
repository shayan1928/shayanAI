import { copyFile, cp, mkdir, rm, writeFile } from "node:fs/promises";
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
    nav: [["کارها", "projects.html"], ["دربارهٔ من", "about.html"]],
    contact: "گفتگو با من", footer: "ساخته‌شده با فکر، مهندسی و توجه به جزئیات.", place: "مشهد · وکیل‌آباد", language: "EN",
    role: "دانشجوی مهندسی کامپیوتر · توسعه‌دهنده و مدیر محصول", view: "دیدن پروژه‌ها", about: "بیشتر دربارهٔ من", github: "گیت‌هاب",
    live: "مشاهدهٔ محصول", overview: "صفحهٔ معرفی عمومی", details: "حوزه‌های پروژه",
    privacy: "این معرفی بر اساس اطلاعات عمومی پروژه نوشته شده است.", back: "بازگشت به پروژه‌ها",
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
    nav: [["Work", "projects.html"], ["About", "about.html"]],
    contact: "Get in touch", footer: "Built with clear thinking, engineering and attention to detail.", place: "Mashhad · Vakilabad, Iran", language: "فا",
    role: "Computer Engineering Student · Developer & Product Builder", view: "Explore projects", about: "More about me", github: "GitHub",
    live: "Visit product", overview: "Public project overview", details: "Project focus",
    privacy: "This overview is based on public project information.", back: "Back to projects",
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
  const langName = lang === "fa" ? "فارسی" : "English";
  return "<a class='skip-link' href='#main'>" + (lang === "fa" ? "رفتن به محتوا" : "Skip to content") + "</a>" +
    "<header class='sa-header'><div class='sa-header-inner wrap'><a class='sa-brand' href='./" + pageFile(lang, "index.html") + "' aria-label='" + t.brand + "'><span class='sa-monogram'>SA</span><span class='sa-brand-name'>" + (lang === "fa" ? "شایان عسکری" : "Shayan Askari") + "</span></a>" +
    "<nav class='sa-nav' aria-label='" + (lang === "fa" ? "منوی اصلی" : "Main navigation") + "'>" + links + "</nav>" +
    "<div class='sa-actions'><button class='sa-icon-button' type='button' data-theme-toggle data-label-light='" + (lang === "fa" ? "تغییر به تم روشن" : "Switch to light theme") + "' data-label-dark='" + (lang === "fa" ? "تغییر به تم تیره" : "Switch to dark theme") + "' aria-label='" + (lang === "fa" ? "تغییر تم روشن و تیره" : "Toggle light and dark theme") + "' title='" + (lang === "fa" ? "تغییر تم روشن و تیره" : "Toggle light and dark theme") + "'><span aria-hidden='true'>◐</span></button><a class='sa-language' href='./" + alternate + "' hreflang='" + (lang === "fa" ? "en" : "fa") + "' lang='" + (lang === "fa" ? "en" : "fa") + "' aria-label='" + (lang === "fa" ? "View in English" : "مشاهده به فارسی") + "'>" + t.language + "</a><a class='sa-contact-link' href='https://t.me/Shayan_Top' target='_blank' rel='noopener noreferrer'>" + t.contact + " <span aria-hidden='true'>↗</span></a></div></div></header>";
}

function renderFooter(lang: Language): string {
  const t = ui[lang];
  return "<footer class='sa-footer'><div class='wrap sa-footer-inner'><a class='sa-footer-brand' href='./" + pageFile(lang, "index.html") + "'>" + t.brand + " <span>© 2026</span></a><div class='sa-footer-links'><a href='https://github.com/shayan1928' target='_blank' rel='noopener noreferrer'>GitHub ↗</a><a href='https://t.me/Shayan_Top' target='_blank' rel='noopener noreferrer'>Telegram ↗</a><span>" + t.place + "</span></div></div></footer>";
}

function renderDocument(lang: Language, filename: string, title: string, description: string, active: string, body: string, image: string, alternatePage: string = active): string {
  const direction = lang === "fa" ? "rtl" : "ltr";
  const canonical = siteUrl + "/" + (filename === "index.html" ? "" : filename);
  const alternate = pageFile(lang === "fa" ? "en" : "fa", alternatePage);
  return "<!doctype html><html lang='" + lang + "' dir='" + direction + "'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><meta name='theme-color' content='#111713'><meta name='description' content='" + esc(description) + "'><title>" + esc(title) + "</title><link rel='canonical' href='" + canonical + "'><link rel='alternate' hreflang='" + (lang === "fa" ? "en" : "fa") + "' href='" + siteUrl + "/" + alternate + "'><link rel='alternate' hreflang='x-default' href='" + siteUrl + "/index.html'><link rel='icon' href='./favicon.svg' type='image/svg+xml'><link rel='preload' href='./estedad.woff2' as='font' type='font/woff2' crossorigin><script>try{document.documentElement.dataset.theme=localStorage.getItem('shayan-theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')}catch(e){document.documentElement.dataset.theme='dark'}</script><link rel='stylesheet' href='./styles.css'><script src='./theme.js' defer></script><meta property='og:type' content='website'><meta property='og:site_name' content='Shayan Askari'><meta property='og:title' content='" + esc(title) + "'><meta property='og:description' content='" + esc(description) + "'><meta property='og:url' content='" + canonical + "'><meta property='og:image' content='" + siteUrl + "/" + image + "'><meta name='twitter:card' content='summary_large_image'></head><body class='lang-" + lang + "'>" + renderHeader(lang, active, alternatePage) + body + renderFooter(lang) + "</body></html>";
}

function renderProjectCard(project: Project, lang: Language, index: number): string {
  const t = ui[lang];
  const detail = pageFile(lang, "project-" + project.slug + ".html");
  return "<article class='sa-project-card'><a class='sa-project-image' href='./" + detail + "' aria-label='" + esc(project.title[lang]) + " — " + t.readMore + "'><img src='./" + project.image + "' alt='" + (lang === "fa" ? "تصویر پروژهٔ " : "Project artwork for ") + esc(project.title[lang]) + "' loading='lazy'><span class='sa-project-open' aria-hidden='true'>↗</span></a><div class='sa-project-info'><p class='sa-project-category'>" + esc(project.category[lang]) + "</p><h3><a href='./" + detail + "'>" + esc(project.title[lang]) + "</a></h3><p>" + esc(project.summary[lang]) + "</p></div></article>";
}



function renderProjectDetail(project: Project, lang: Language): string {
  const t = ui[lang];
  const bullets = project.focus[lang].map(function (item) { return "<li>" + esc(item) + "</li>"; }).join("");
  const external = "<a class='sa-button-primary' href='" + project.repo + "' target='_blank' rel='noopener noreferrer'>" + t.overview + " <span>↗</span></a>" + (project.live ? "<a class='sa-text-link' href='" + project.live + "' target='_blank' rel='noopener noreferrer'>" + t.live + " ↗</a>" : "");
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const back = lang === 'fa' ? 'بازگشت به پروژه‌ها' : 'All projects';
  const label = lang === 'fa' ? 'این معرفی بر اساس اطلاعات عمومی پروژه نوشته شده است.' : 'This overview is based on public project information.';
  return "<main id='main'><section class='sa-project-detail wrap'><a class='sa-back' href='./" + pageFile(lang, 'projects.html') + "'>← " + back + "</a><div class='sa-detail-grid'><div class='sa-detail-copy'><p class='sa-eyebrow'><span></span>" + esc(project.category[lang]) + "</p><h1>" + esc(project.title[lang]) + "</h1><p class='sa-page-lead'>" + esc(project.description[lang]) + "</p><div class='sa-hero-links'>" + external + "</div><p class='sa-detail-note'>" + label + "</p></div><figure class='sa-detail-image'><img src='./" + project.image + "' alt='" + esc(project.title[lang]) + "' fetchpriority='high'><figcaption>" + esc(project.category[lang]) + "</figcaption></figure></div></section><section class='sa-detail-focus wrap'><div><p class='sa-eyebrow'><span></span>" + (lang === 'fa' ? 'تمرکز پروژه' : 'PROJECT FOCUS') + "</p><h2>" + (lang === 'fa' ? 'از مسئله تا محصول' : 'From problem to product') + "</h2></div><ul>" + bullets + "</ul></section><section class='sa-next-project wrap'><span>" + (lang === 'fa' ? 'پروژهٔ بعدی' : 'NEXT PROJECT') + "</span><a href='./" + pageFile(lang, 'project-' + next.slug + '.html') + "'>" + next.title[lang] + " <span>↗</span></a></section></main>";
}

function renderHomeEditorial(lang: Language): string {
  const t = ui[lang];
  const cards = projects.slice(0, 3).map(function (project, index) { return renderProjectCard(project, lang, index); }).join("");
  const hero = "<section class='sa-hero wrap'><div class='sa-hero-copy'><p class='sa-eyebrow'><span></span>" + (lang === "fa" ? "دانشجوی مهندسی کامپیوتر · مشهد" : "Computer Engineering Student · Mashhad") + "</p><h1>" + (lang === "fa" ? "سلام، من شایانم.<br>ایده‌ها را <em>می‌سازم.</em>" : "Hello, I’m Shayan.<br>I turn ideas into <em>useful work.</em>") + "</h1><p class='sa-lead'>" + (lang === "fa" ? "بنیان‌گذار و توسعه‌دهندهٔ اصلی آیتاز. محصول دیجیتال، وب و ابزار کاربردی می‌سازم؛ با علاقه به طراحی بصری و نوشتار پژوهشی." : "Founder and lead developer at AITAZ. I build digital products, websites and practical tools, alongside visual design and research writing.") + "</p><div class='sa-hero-links'><a class='sa-button-primary' href='./" + pageFile(lang, "projects.html") + "'>" + (lang === "fa" ? "پروژه‌ها" : "View projects") + " <span>↗</span></a><a class='sa-text-link' href='./" + pageFile(lang, "about.html") + "'>" + (lang === "fa" ? "دربارهٔ من" : "About me") + " <span>↗</span></a></div><div class='sa-hero-note'><span class='sa-availability'><i></i>" + (lang === "fa" ? "آمادهٔ همکاری" : "Open to collaboration") + "</span><span>AITAZ <b>·</b> " + (lang === "fa" ? "طراح محصول و توسعه‌دهنده" : "Product & engineering") + "</span></div></div><figure class='sa-portrait'><div class='sa-portrait-orbit'></div><div class='sa-portrait-frame'><img src='./avatar.webp' alt='" + (lang === "fa" ? "تصویر شایان عسکری" : "Portrait of Shayan Askari") + "' fetchpriority='high'></div><span class='sa-portrait-index'>SA<span> / 26</span></span><figcaption><span class='sa-portrait-mark'>S<span>.</span>A</span><span>" + (lang === "fa" ? "از ایده تا اجرا" : "IDEA TO EXECUTION") + "</span></figcaption></figure><div class='sa-side-note' aria-hidden='true'>DESIGN · BUILD · LEARN</div></section>";
  const work = "<section class='sa-work-section wrap'><div class='sa-section-heading'><div><p class='sa-eyebrow'><span></span>" + (lang === "fa" ? "چند انتخاب از کارها" : "SELECTED WORK") + "</p><h2>" + (lang === "fa" ? "محصولاتی که ساختم" : "Things I’ve built") + "</h2></div><a class='sa-text-link' href='./" + pageFile(lang, "projects.html") + "'>" + (lang === "fa" ? "همهٔ پروژه‌ها" : "All projects") + " <span>↗</span></a></div><div class='sa-project-grid'>" + cards + "</div></section>";
  const lanes = [
    { title: lang === "fa" ? "طراحی بصری" : "Visual design", copy: lang === "fa" ? "هویت بصری و گرافیک دیجیتال" : "Identity and digital graphics", url: "design.html", number: "01" },
    { title: lang === "fa" ? "نوشتار و پژوهش" : "Writing & research", copy: lang === "fa" ? "مقاله و روایت فنی" : "Articles and technical writing", url: "research.html", number: "02" },
    { title: lang === "fa" ? "مهندسی کامپیوتر" : "Computer engineering", copy: lang === "fa" ? "یادگیری از مسیر ساختن" : "Learning through building", url: "student-work.html", number: "03" }
  ].map(function (item) { return "<a class='sa-lane' href='./" + pageFile(lang, item.url) + "'><span>" + item.number + "</span><div><b>" + item.title + "</b><small>" + item.copy + "</small></div><i aria-hidden='true'>↗</i></a>"; }).join("");
  const areas = "<section class='sa-areas wrap'><p class='sa-eyebrow'><span></span>" + (lang === "fa" ? "فراتر از کدنویسی" : "BEYOND CODE") + "</p><div class='sa-lane-grid'>" + lanes + "</div></section>";
  const contact = "<section class='sa-contact wrap'><div><p class='sa-eyebrow'><span></span>" + (lang === "fa" ? "مشهد · وکیل‌آباد" : "Mashhad · Vakilabad") + "</p><h2>" + (lang === "fa" ? "یک ایدهٔ خوب را شروع کنیم؟" : "Have a good idea in mind?") + "</h2></div><a class='sa-button-primary' href='https://t.me/Shayan_Top' target='_blank' rel='noopener noreferrer'>" + (lang === "fa" ? "گفتگو در تلگرام" : "Let’s talk on Telegram") + " <span>↗</span></a></section>";
  return "<main id='main'>" + hero + work + areas + contact + "</main>";
}

function renderAbout(lang: Language): string {
  const t = ui[lang];
  const values = (t.areas as string[]).map(function (item) { return "<li><span>✳</span>" + item + "</li>"; }).join("");
  return "<main id='main'><section class='sa-page-intro wrap'><p class='sa-eyebrow'><span></span>" + (lang === "fa" ? "دربارهٔ من" : "ABOUT") + "</p><h1>" + t.aboutTitle + "</h1><p class='sa-page-lead'>" + t.intro + "</p></section><section class='sa-about wrap'><figure><img src='./avatar.webp' alt='" + (lang === "fa" ? "پرترهٔ شایان عسکری" : "Portrait of Shayan Askari") + "' loading='lazy'><figcaption>" + t.place + "</figcaption></figure><div><p class='sa-eyebrow'><span></span>AITAZ</p><h2>" + (lang === "fa" ? "مهندسی با نگاه محصولی" : "Engineering with a product mindset") + "</h2><p>" + t.approach + "</p><p class='sa-role-line'>" + t.roleAitaz + "</p><h3>" + (lang === "fa" ? "حوزه‌های کار" : "What I work on") + "</h3><ul class='sa-values'>" + values + "</ul></div></section><section class='sa-contact wrap'><div><p class='sa-eyebrow'><span></span>" + (lang === "fa" ? "مشهد · وکیل‌آباد" : "Mashhad · Vakilabad") + "</p><h2>" + t.contactText + "</h2></div><a class='sa-button-primary' href='https://t.me/Shayan_Top' target='_blank' rel='noopener noreferrer'>Telegram ↗</a></section></main>";
}

function renderProjects(lang: Language): string {
  const t = ui[lang];
  const cards = projects.map(function (project, index) { return renderProjectCard(project, lang, index); }).join("");
  return "<main id='main'><section class='sa-page-intro wrap'><p class='sa-eyebrow'><span></span>" + t.projects + "</p><h1>" + t.projectTitle + "</h1><p class='sa-page-lead'>" + (lang === "fa" ? "محصولات و ابزارهای دیجیتالی که در آیتاز ساخته‌ام یا در توسعه‌شان نقش دارم." : "Digital products and tools I have built or helped develop at AITAZ.") + "</p></section><section class='wrap sa-projects-page'><div class='sa-project-grid sa-project-grid-all'>" + cards + "</div></section></main>";
}

function renderComingSoon(lang: Language, kind: "research" | "design" | "student-work"): string {
  const t = ui[lang];
  const title = kind === "research" ? t.researchTitle : kind === "design" ? t.designTitle : t.studentTitle;
  const intro = kind === "research" ? t.researchIntro : kind === "design" ? t.designIntro : t.studentIntro;
  const eyebrow = kind === "research" ? t.research : kind === "design" ? t.visual : t.student;
  const note = kind === "research"
    ? (lang === "fa" ? "مقاله‌های علمی، نوشته‌های فنی و یادداشت‌های پژوهشی." : "Scientific articles, technical writing and research notes.")
    : kind === "design"
      ? (lang === "fa" ? "هویت بصری، گرافیک و طراحی تجربه‌های دیجیتال." : "Visual identity, graphics and digital experience design.")
      : (lang === "fa" ? "پروژه‌های درسی و تمرین‌های مهندسی کامپیوتر." : "Coursework and computer engineering projects.");
  const list = kind === "research" ? (lang === "fa" ? ["نوشتار علمی و پژوهشی", "یادداشت‌ها و روایت فنی"] : ["Research writing", "Technical notes"])
    : kind === "design" ? (lang === "fa" ? ["طراحی هویت و گرافیک", "تصویرسازی دیجیتال"] : ["Identity and graphic design", "Digital illustration"])
      : (lang === "fa" ? ["پروژه‌های مهندسی کامپیوتر", "آزمایش و نمونه‌سازی"] : ["Computer engineering projects", "Experiments and prototypes"]);
  const cards = list.map(function (item, index) { return "<li><span>0" + (index + 1) + "</span>" + item + "</li>"; }).join("");
  return "<main id='main'><section class='sa-page-intro wrap'><p class='sa-eyebrow'><span></span>" + eyebrow + "</p><h1>" + title + "</h1><p class='sa-page-lead'>" + intro + "</p></section><section class='sa-field-page wrap'><div><p class='sa-eyebrow'><span></span>" + (lang === "fa" ? "حوزهٔ فعالیت" : "AREA OF PRACTICE") + "</p><h2>" + (lang === "fa" ? "ایده‌ها در این مسیر شکل می‌گیرند." : "Ideas take shape here.") + "</h2><p>" + note + "</p><a class='sa-button-primary' href='https://t.me/Shayan_Top' target='_blank' rel='noopener noreferrer'>" + t.contact + " ↗</a></div><ul>" + cards + "</ul></section></main>";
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
    ["source-estedad.woff2", "estedad.woff2"]
  ];
  await Promise.all(assets.map(function (item) { return copyFile(path.join(root, item[0]), path.join(out, item[1])); }));
  await copyFile(path.join(root, "Estedad-OFL.txt"), path.join(out, "OFL-Estedad.txt"));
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
  await writeFile(path.join(out, "favicon.svg"), "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='18' fill='#c7f36a'/><text x='32' y='43' text-anchor='middle' fill='#101211' font-family='Arial,sans-serif' font-size='27' font-weight='800'>SA</text></svg>", "utf8");
  await cp(out, root, { recursive: true, force: true });
  console.log("Built " + pages.length + " static pages and " + assets.length + " local assets in dist/ and mirrored them to the GitHub Pages root.");
}

build().catch(function (error: unknown) { console.error(error); process.exitCode = 1; });
