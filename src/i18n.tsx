import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Lang } from './content'

const ar = {
  dir: 'rtl',
  meta: {
    title: 'AYO Web Studio — مواقع تجلب عملاء لأصحاب الأعمال الصغيرة',
    description:
      'AYO Web Studio تصمّم وتبني مواقع ومتاجر وأنظمة حجز سريعة لأصحاب الأعمال الصغيرة. سعر ثابت قبل البدء، وردّ خلال 24 ساعة.',
  },
  nav: {
    work: 'الأعمال',
    services: 'الخدمات',
    process: 'الطريقة',
    pricing: 'الأسعار',
    faq: 'الأسئلة',
    contact: 'تواصل',
    cta: 'اطلب عرض سعر',
    menu: 'القائمة',
    close: 'إغلاق',
    lang: 'اللغة',
  },
  hero: {
    badge: 'نقبل عددًا محدودًا من المشاريع · 2026',
    titleA: 'مواقع تجلب لك',
    titleB: 'عملاء يدفعون.',
    sub: 'استوديو صغير يبني مواقع واضحة وسريعة للأعمال الصغيرة، ثم يجعل الخطوة التالية بديهية: اتصال، حجز أو طلب.',
    primary: 'اطلب عرض سعر',
    secondary: 'شاهد الأعمال',
    scroll: 'مرّر',
    cardLabel: 'نموذج حيّ يمكنك فتحه',
    strip: ['صفحات واضحة', 'سرعة على الجوال', 'سعر ثابت', 'تكتب بلغة مفهومة', '30 يومًا إصلاحات', 'الكود لك'],
    stats: [
      { value: '04', label: 'نماذج حيّة الآن' },
      { value: '24h', label: 'ردّ على كل استفسار' },
      { value: '03', label: 'لغات: عربي · فرنسي · إنجليزي' },
      { value: '01', label: 'مطوّر من البداية للنهاية' },
    ],
  },
  proof: {
    label: '01 — الدليل',
    title: 'دليل تتحقّق منه في عشر ثوانٍ.',
    sub: 'لا شعارات مستعارة. النماذج مفتوحة الآن، ووقت الرد وعد، وكل رقم لا نملكه بعد مكتوب صراحة كفراغ.',
    groups: [
      {
        title: 'الأرقام',
        items: [
          '4 نماذج حيّة يمكنك فتحها الآن',
          '24 ساعة — متوسط وقت الرد',
          'مشاريع مسلَّمة لعميل دافع — [مكان شاغر]',
          'متوسط مدة التسليم — [مكان شاغر]',
          'رضا العملاء — [مكان شاغر]',
        ],
      },
      {
        title: 'العملاء',
        items: [
          '[مكان شاغر] اسم أول عميل — يُضاف بموافقة مكتوبة فقط',
          '[مكان شاغر] اسم العميل — يُضاف بموافقة مكتوبة فقط',
          'نشاطك أنت — المكان التالي',
        ],
      },
    ],
    teaser: 'التالي: الأعمال خلف هذه النماذج، مع المشكلة والنتيجة لكل واحد.',
  },
  work: {
    label: '02 — أعمال مختارة',
    title: 'أربعة أعمال. افتح أيها.',
    sub: 'كل مشروع بدأ بمشكلة في العمل، لا بقالب. افتح النموذج، ثم اقرأ دراسة الحالة: المشكلة، الطريقة، النتيجة.',
    note: 'العلامات والبيانات في هذه النماذج وهمية. النتائج تصف ما يفعله البناء، لا أرقام مبيعات عميل.',
    problem: 'المشكلة',
    result: 'النتيجة',
    open: 'افتح النموذج',
    details: 'اقرأ دراسة الحالة',
    demo: 'نموذج',
    yourTitle: 'مشروعك هنا',
    yourBody: 'دراسة الحالة القادمة في هذه الصفحة يمكن أن تكون لك. اشرح المشكلة واحصل على سعر ثابت خلال 24 ساعة.',
    yourCta: 'ابدأ مشروعك',
    teaser: 'التالي: كيف يُبنى مشروع كهذا لعملك، أسبوعًا بأسبوع.',
  },
  modal: {
    problem: 'المشكلة',
    approach: 'الطريقة',
    result: 'النتيجة',
    stack: 'بُني بـ',
    visit: 'افتح النموذج الحيّ',
    note: 'هذا النموذج ببيانات وهمية. أي تعديل تجريه يبقى في متصفحك.',
    close: 'إغلاق',
  },
  services: {
    label: '03 — الخدمات',
    title: 'أربع طرق نساعد بها.',
    sub: 'اختر الأقرب إلى مشكلتك. كل سعر يُثبَّت قبل بدء العمل.',
    includes: 'ما تحصل عليه',
    teaser: 'التالي: الأرقام. سعر ثابت لكل حزمة.',
  },
  pricing: {
    label: '04 — الأسعار',
    title: 'أسعار واضحة. بلا فاتورة بالساعة.',
    sub: 'سعر ثابت لكل حزمة، يُتَّفق عليه قبل البدء.',
    includes: 'ما تحصل عليه',
    note: 'الأسعار بالدينار الجزائري. النطاق والاستضافة يُدفعان منفصلين وباسمك.',
    teaser: 'التالي: كيف يسير العمل، أسبوعًا بأسبوع.',
  },
  process: {
    label: '05 — الطريقة',
    title: 'أربع خطوات. بلا مفاجآت.',
    sub: 'تعرف دائمًا ما يحدث، وما نحتاجه منك، ومتى ينتهي.',
    time: 'المدة المعتادة',
    you: 'أنت',
    teaser: 'التالي: الأسئلة التي تُطرح قبل الدفع.',
  },
  faq: {
    label: '06 — الأسئلة',
    title: 'الأسئلة التي ستطرحها الآن.',
    sub: 'أجوبة مباشرة، بما فيها أسئلة المال.',
    items: [
      {
        q: 'كم يكلّف الموقع؟',
        a: 'صفحة هبوط واحدة بـ10.000 دج، موقع من عدة صفحات بـ15.000 دج، موقع بقاعدة بيانات ونظام دخول بـ20.000 دج، وبـ25.000 دج مع لوحة تحكم. النطاق والاستضافة منفصلان. السعر ثابت ومكتوب قبل البدء.',
      },
      {
        q: 'كم يستغرق؟',
        a: 'من أسبوعين إلى ثلاثة لموقع من صفحة إلى خمس صفحات. من أربعة إلى ستة أسابيع لمتجر أو نظام حجز. يبدأ العدّ عندما أستلم نصوصك وصورك.',
      },
      {
        q: 'كم تعديلًا يشمل السعر؟',
        a: 'جولتا تعديل على التصميم وجولتان على الموقع النهائي. التعديلات النصية الصغيرة مجانية 30 يومًا بعد النشر.',
      },
      {
        q: 'من يدير الاستضافة؟',
        a: 'أجهّزها باسمك وأبقى على متابعتها. الاستضافة تكلّف عادة [مكان شاغر] شهريًا، تدفعها أنت مباشرة إلى المزوّد.',
      },
      {
        q: 'هل أملك الموقع؟',
        a: 'نعم. النطاق وحساب الاستضافة والكود باسمك. يمكنك نقلها إلى مطوّر آخر وقت شئت.',
      },
      {
        q: 'ما الدعم بعد النشر؟',
        a: '30 يومًا من الإصلاحات بلا مقابل. بعدها إما خطة عناية شهرية أو دفع عند كل تعديل، حسب ما يناسبك.',
      },
    ],
    teaser: 'التالي: اشرح المشكلة واحصل على سعر.',
  },
  contact: {
    label: '07 — نبدأ',
    title: 'اشرح ما تحتاجه. ستحصل على سعر خلال 24 ساعة.',
    sub: 'أربعة حقول. لا مكالمة بيع، ولا التزام.',
    name: 'الاسم',
    namePh: 'اسمك الكامل',
    email: 'البريد الإلكتروني',
    emailPh: 'you@example.com',
    business: 'نوع النشاط',
    businessOptions: [
      'عيادة أو صحة',
      'مطعم أو مقهى',
      'متجر تجزئة',
      'حرف وخدمات',
      'استوديو أو وكالة',
      'نشاط آخر',
    ],
    message: 'وصف المشروع',
    messagePh: 'ما الذي تريد بناءه؟ ما المشكلة؟ ومتى تحتاجه؟',
    submit: 'اطلب عرض السعر',
    sending: 'جارٍ الإرسال…',
    success: 'وصلت رسالتك. ستصلك إجابة خلال 24 ساعة.',
    error: 'تعذّر الإرسال. جرّب مرة أخرى أو راسلني بالبريد مباشرة.',
    captcha: 'أكمل التحقق من أنك لست روبوتًا ثم أرسل مرة أخرى.',
    blocked: 'رسائل كثيرة من اتصالك. انتظر عشر دقائق ثم جرّب مرة أخرى.',
    turnstile: 'محمي بواسطة Cloudflare Turnstile.',
    invalid: 'راجع الحقول: بريد صالح، اسم من حرفين، ونص من 10 أحرف على الأقل.',
    wait: 'أرسلت رسالة قبل قليل. انتظر نصف دقيقة قبل المحاولة ثانية.',
    privacy: 'تُرسل عبر خادم صغير يتحقق من رمز الحماية، ثم إلى بريدي عبر Web3Forms. لا قوائم بريدية، ولا تتبّع.',
    emailLabel: 'البريد المباشر',
    whatsapp: 'واتساب',
    reply: 'ردّ خلال 24 ساعة · عربي / فرنسي / إنجليزي',
  },
  footer: {
    studio: 'AYO Web Studio',
    tagline: 'مواقع للأعمال الصغيرة، يبنيها مطوّر واحد.',
    rights: 'جميع الحقوق محفوظة.',
    built: 'مبني بـ React وTypeScript — بلا قوالب.',
    back: 'إلى الأعلى',
    demo: 'كل مشروع وكل رقم في هذا الموقع نموذج عرض أو فراغ مكتوب صراحة.',
  },
}

export type Copy = typeof ar

const fr: Copy = {
  dir: 'ltr',
  meta: {
    title: 'AYO Web Studio — des sites qui apportent des clients',
    description:
      'AYO Web Studio conçoit des sites, boutiques et systèmes de réservation rapides pour les petites entreprises. Prix fixe avant de commencer, réponse sous 24 heures.',
  },
  nav: {
    work: 'Projets',
    services: 'Services',
    process: 'Méthode',
    pricing: 'Tarifs',
    faq: 'FAQ',
    contact: 'Contact',
    cta: 'Devis gratuit',
    menu: 'Menu',
    close: 'Fermer',
    lang: 'Langue',
  },
  hero: {
    badge: 'Quelques projets acceptés · 2026',
    titleA: 'Des sites qui',
    titleB: 'apportent des clients.',
    sub: 'Un petit studio qui construit des sites clairs et rapides pour les petites entreprises, puis rend l’étape suivante évidente : appeler, réserver ou commander.',
    primary: 'Devis gratuit',
    secondary: 'Voir les projets',
    scroll: 'Défiler',
    cardLabel: 'Une démo en ligne à ouvrir',
    strip: [
      'Pages claires',
      'Rapide sur mobile',
      'Prix fixe',
      'Langage simple',
      '30 jours de correctifs',
      'Le code vous appartient',
    ],
    stats: [
      { value: '04', label: 'démos en ligne' },
      { value: '24h', label: 'réponse à chaque demande' },
      { value: '03', label: 'langues : AR · FR · EN' },
      { value: '01', label: 'développeur, du début à la fin' },
    ],
  },
  proof: {
    label: '01 — Preuves',
    title: 'Des preuves vérifiables en dix secondes.',
    sub: 'Aucun logo emprunté. Les démos sont ouvertes, le délai de réponse est une promesse, et chaque chiffre manquant est écrit noir sur blanc comme un emplacement.',
    groups: [
      {
        title: 'Les chiffres',
        items: [
          '4 démos en ligne, à ouvrir maintenant',
          '24 heures — délai de réponse moyen',
          'Projets livrés à un client payant — [EMPLACEMENT]',
          'Délai de livraison moyen — [EMPLACEMENT]',
          'Satisfaction client — [EMPLACEMENT]',
        ],
      },
      {
        title: 'Clients',
        items: [
          '[EMPLACEMENT] Nom du premier client — ajouté avec accord écrit uniquement',
          '[EMPLACEMENT] Nom du client — ajouté avec accord écrit uniquement',
          'Votre entreprise — la place suivante',
        ],
      },
    ],
    teaser: 'Ensuite : les projets derrière ces démos, avec le problème et le résultat.',
  },
  work: {
    label: '02 — Sélection',
    title: 'Quatre projets. Ouvrez-en un.',
    sub: 'Chaque projet part d’un problème d’entreprise, pas d’un template. Ouvrez la démo, puis lisez l’étude de cas : problème, approche, résultat.',
    note: 'Les marques et les données de ces démos sont fictives. Les résultats décrivent ce que fait le site, pas le chiffre d’affaires d’un client.',
    problem: 'Problème',
    result: 'Résultat',
    open: 'Ouvrir la démo',
    details: 'Lire l’étude de cas',
    demo: 'Démo',
    yourTitle: 'Votre projet ici',
    yourBody: 'La prochaine étude de cas de cette page peut être la vôtre. Décrivez le problème et recevez un prix fixe sous 24 heures.',
    yourCta: 'Démarrer votre projet',
    teaser: 'Ensuite : comment un tel projet se construit pour votre entreprise, semaine par semaine.',
  },
  modal: {
    problem: 'Le problème',
    approach: 'L’approche',
    result: 'Le résultat',
    stack: 'Construit avec',
    visit: 'Ouvrir la démo',
    note: 'Cette démo utilise des données fictives. Vos modifications restent dans votre navigateur.',
    close: 'Fermer',
  },
  services: {
    label: '03 — Services',
    title: 'Quatre façons de vous aider.',
    sub: 'Choisissez la plus proche de votre problème. Chaque prix est fixé avant le début du travail.',
    includes: 'Ce qui est inclus',
    teaser: 'Ensuite : les chiffres. Un prix fixe par formule.',
  },
  pricing: {
    label: '04 — Tarifs',
    title: 'Des prix clairs. Sans facturation à l’heure.',
    sub: 'Un prix fixe par formule, convenu avant le début du travail.',
    includes: 'Ce qui est inclus',
    note: 'Prix en dinars algériens. Le domaine et l’hébergement sont payés séparément, à votre nom.',
    teaser: 'Ensuite : comment se déroule le travail, semaine par semaine.',
  },
  process: {
    label: '05 — Méthode',
    title: 'Quatre étapes. Sans surprises.',
    sub: 'Vous savez toujours ce qui se passe, ce qu’il nous faut de vous, et quand cela se termine.',
    time: 'Durée habituelle',
    you: 'Vous',
    teaser: 'Ensuite : les questions que l’on pose avant de payer.',
  },
  faq: {
    label: '06 — FAQ',
    title: 'Les questions que vous allez poser.',
    sub: 'Des réponses directes, y compris sur l’argent.',
    items: [
      {
        q: 'Combien coûte un site ?',
        a: '10 000 DA pour une page unique, 15 000 DA pour un site de plusieurs pages, 20 000 DA pour un site avec base de données et connexion, et 25 000 DA avec un panneau d’administration. Le domaine et l’hébergement sont séparés. Le prix est fixe et écrit avant le début.',
      },
      {
        q: 'Combien de temps cela prend-il ?',
        a: 'Deux à trois semaines pour un site d’une à cinq pages. Quatre à six semaines pour une boutique ou un système de réservation. Le compte à rebours démarre quand j’ai vos textes et vos photos.',
      },
      {
        q: 'Combien de modifications sont incluses ?',
        a: 'Deux tours sur le design et deux sur le site final. Les petits changements de texte sont gratuits pendant 30 jours après la mise en ligne.',
      },
      {
        q: 'Qui gère l’hébergement ?',
        a: 'Je l’installe à votre nom et j’en assure le suivi. L’hébergement coûte en général [EMPLACEMENT] par mois, payé par vous directement au fournisseur.',
      },
      {
        q: 'Le site m’appartient-il ?',
        a: 'Oui. Le domaine, le compte d’hébergement et le code sont à votre nom. Vous pouvez les transférer à un autre développeur quand vous voulez.',
      },
      {
        q: 'Quel suivi après la mise en ligne ?',
        a: '30 jours de correctifs sans frais. Ensuite, soit une formule d’entretien mensuelle, soit un paiement à chaque changement, selon ce qui vous convient.',
      },
    ],
    teaser: 'Ensuite : décrivez le problème et recevez un prix.',
  },
  contact: {
    label: '07 — Démarrer',
    title: 'Dites-nous ce qu’il vous faut. Prix sous 24 heures.',
    sub: 'Quatre champs. Aucun appel commercial, aucun engagement.',
    name: 'Nom',
    namePh: 'Votre nom complet',
    email: 'E-mail',
    emailPh: 'vous@exemple.com',
    business: 'Type d’activité',
    businessOptions: [
      'Cabinet de santé',
      'Restaurant ou café',
      'Commerce de détail',
      'Artisan ou services',
      'Studio ou agence',
      'Autre activité',
    ],
    message: 'Description du projet',
    messagePh: 'Que voulez-vous construire ? Quel est le problème ? Pour quand ?',
    submit: 'Recevoir mon devis',
    sending: 'Envoi…',
    success: 'Message reçu. Vous aurez une réponse sous 24 heures.',
    error: 'Envoi impossible. Réessayez ou écrivez-moi directement.',
    captcha: 'Terminez la vérification anti-robot, puis renvoyez.',
    blocked: 'Trop de messages depuis votre connexion. Réessayez dans dix minutes.',
    turnstile: 'Protégé par Cloudflare Turnstile.',
    invalid: 'Vérifiez les champs : e-mail valide, nom de 2 lettres, message de 10 lettres minimum.',
    wait: 'Vous venez d’envoyer un message. Attendez 30 secondes avant de réessayer.',
    privacy: 'Envoyé via un petit serveur qui vérifie le jeton anti-robot, puis à ma boîte via Web3Forms. Aucune liste de diffusion, aucun tracking.',
    emailLabel: 'E-mail direct',
    whatsapp: 'WhatsApp',
    reply: 'Réponse sous 24 h · AR / FR / EN',
  },
  footer: {
    studio: 'AYO Web Studio',
    tagline: 'Des sites pour petites entreprises, construits par un seul développeur.',
    rights: 'Tous droits réservés.',
    built: 'Construit avec React et TypeScript — sans template.',
    back: 'Haut de page',
    demo: 'Chaque projet et chaque chiffre de ce site est une démo ou un emplacement clairement indiqué.',
  },
}

const en: Copy = {
  dir: 'ltr',
  meta: {
    title: 'AYO Web Studio — websites that bring you customers',
    description:
      'AYO Web Studio designs and builds clear, fast websites, stores and booking systems for small businesses. Fixed price before work starts. Reply within 24 hours.',
  },
  nav: {
    work: 'Work',
    services: 'Services',
    process: 'Process',
    pricing: 'Pricing',
    faq: 'FAQ',
    contact: 'Contact',
    cta: 'Get a free quote',
    menu: 'Menu',
    close: 'Close',
    lang: 'Language',
  },
  hero: {
    badge: 'Taking a few projects · 2026',
    titleA: 'Websites that bring',
    titleB: 'you customers.',
    sub: 'A small studio that builds clear, fast websites for small businesses, then makes the next step obvious: call, book or order.',
    primary: 'Get a free quote',
    secondary: 'See our work',
    scroll: 'Scroll',
    cardLabel: 'A live demo you can open',
    strip: [
      'Clear pages',
      'Fast on mobile',
      'Fixed price',
      'Plain English',
      '30 days of fixes',
      'You own the code',
    ],
    stats: [
      { value: '04', label: 'live demos, open now' },
      { value: '24h', label: 'reply to every enquiry' },
      { value: '03', label: 'languages: AR · FR · EN' },
      { value: '01', label: 'developer, start to finish' },
    ],
  },
  proof: {
    label: '01 — Proof',
    title: 'Proof you can check in ten seconds.',
    sub: 'No borrowed logos. The demos are open, the reply time is a promise, and every number we do not have yet is marked as a placeholder.',
    groups: [
      {
        title: 'The numbers',
        items: [
          '4 live demos you can open right now',
          '24 hours — average reply time',
          'Projects delivered to a paying client — [PLACEHOLDER]',
          'Average delivery time — [PLACEHOLDER]',
          'Client satisfaction — [PLACEHOLDER]',
        ],
      },
      {
        title: 'Clients',
        items: [
          '[PLACEHOLDER] First client name — added with written permission only',
          '[PLACEHOLDER] Client name — added with written permission only',
          'Your business — the next place',
        ],
      },
    ],
    teaser: 'Next: the work behind those demos, with the problem and the result for each.',
  },
  work: {
    label: '02 — Featured work',
    title: 'Four builds. Open any of them.',
    sub: 'Each project started with a business problem, not a template. Open the demo, then read the case study: problem, approach, result.',
    note: 'The brands and data in these demos are fictional. Results describe what each build does, not a client’s revenue.',
    problem: 'Problem',
    result: 'Result',
    open: 'Open live demo',
    details: 'Read the case study',
    demo: 'Demo',
    yourTitle: 'Your project here',
    yourBody:
      'The next case study on this page can be yours. Tell us the problem and get a fixed price within 24 hours.',
    yourCta: 'Start your project',
    teaser: 'Next: how a project like this gets built for your business, week by week.',
  },
  modal: {
    problem: 'The problem',
    approach: 'The approach',
    result: 'The result',
    stack: 'Built with',
    visit: 'Open the live demo',
    note: 'This demo uses fictional data. Anything you change stays in your browser.',
    close: 'Close',
  },
  services: {
    label: '03 — Services',
    title: 'Four ways we can help.',
    sub: 'Pick the one closest to your problem. Every price is fixed before work starts.',
    includes: 'What is included',
    teaser: 'Next: the numbers. One fixed price per package.',
  },
  pricing: {
    label: '04 — Pricing',
    title: 'Clear prices. No hourly billing.',
    sub: 'One fixed price per package, agreed before work starts.',
    includes: 'What is included',
    note: 'Prices are in Algerian dinars. Domain and hosting are paid separately, in your name.',
    teaser: 'Next: how the work runs, week by week.',
  },
  process: {
    label: '05 — Process',
    title: 'Four steps. No surprises.',
    sub: 'You always know what is happening, what we need from you, and when it ends.',
    time: 'Typical time',
    you: 'You',
    teaser: 'Next: the questions people ask before they pay.',
  },
  faq: {
    label: '06 — FAQ',
    title: 'The questions you are about to ask.',
    sub: 'Straight answers, including the ones about money.',
    items: [
      {
        q: 'How much does a website cost?',
        a: '10,000 DA for a single landing page, 15,000 DA for a multi-page site, 20,000 DA for a site with a database and login, and 25,000 DA with a control panel. Domain and hosting are separate. The price is fixed and written before work starts.',
      },
      {
        q: 'How long does it take?',
        a: 'Two to three weeks for a one-page or five-page site. Four to six weeks for a store or a booking system. The clock starts when I have your text and photos.',
      },
      {
        q: 'How many revisions are included?',
        a: 'Two rounds on the design and two on the finished site. Small text changes are free for 30 days after launch.',
      },
      {
        q: 'Who handles hosting?',
        a: 'I set it up in your name and keep it running. Hosting usually costs [PLACEHOLDER] a month, paid by you directly to the provider.',
      },
      {
        q: 'Do I own the website?',
        a: 'Yes. The domain, the hosting account and the code are yours. You can move them to another developer at any time.',
      },
      {
        q: 'What support do I get after launch?',
        a: '30 days of fixes at no cost. After that, either a monthly care plan or pay per change, whichever suits you.',
      },
    ],
    teaser: 'Next: tell us the problem and get a price.',
  },
  contact: {
    label: '07 — Start',
    title: 'Tell us what you need. Get a price in 24 hours.',
    sub: 'Four fields. No sales call, no obligation.',
    name: 'Name',
    namePh: 'Your full name',
    email: 'Email',
    emailPh: 'you@example.com',
    business: 'Business type',
    businessOptions: [
      'Clinic or health',
      'Restaurant or café',
      'Shop or retail',
      'Trades and services',
      'Studio or agency',
      'Other business',
    ],
    message: 'Project description',
    messagePh: 'What do you need to build? What is the problem? When do you need it?',
    submit: 'Get my free quote',
    sending: 'Sending…',
    success: 'Message received. You will hear from me within 24 hours.',
    error: 'Could not send. Please try again or email me directly.',
    captcha: 'Finish the anti-robot check, then send again.',
    blocked: 'Too many messages from your connection. Try again in ten minutes.',
    turnstile: 'Protected by Cloudflare Turnstile.',
    invalid: 'Check the fields: a valid email, a name of 2 letters, and a message of 10 letters or more.',
    wait: 'You sent a message a moment ago. Wait 30 seconds before you try again.',
    privacy: 'Sent through a small server that checks the anti-robot token, then to my inbox via Web3Forms. No mailing list, no tracking.',
    emailLabel: 'Direct email',
    whatsapp: 'WhatsApp',
    reply: 'Reply within 24 hours · AR / FR / EN',
  },
  footer: {
    studio: 'AYO Web Studio',
    tagline: 'Websites for small businesses, built by one developer.',
    rights: 'All rights reserved.',
    built: 'Built with React and TypeScript — no template.',
    back: 'Back to top',
    demo: 'Every project and every number on this site is a demo or a marked placeholder.',
  },
}

const dictionaries: Record<Lang, Copy> = { ar, fr, en }

const STORAGE_KEY = 'ayo.portfolio.lang'

function detectLang(): Lang {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'ar' || saved === 'fr' || saved === 'en') return saved
  } catch {
    /* storage blocked */
  }
  const nav = navigator.language.slice(0, 2).toLowerCase()
  if (nav === 'ar') return 'ar'
  if (nav === 'fr') return 'fr'
  return 'en'
}

type I18nValue = {
  lang: Lang
  dir: string
  c: Copy
  setLang: (lang: Lang) => void
}

const I18nContext = createContext<I18nValue | null>(null)

function setMeta(name: string, content: string) {
  let tag = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.name = name
    document.head.appendChild(tag)
  }
  tag.content = content
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detectLang)
  const c = dictionaries[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = c.dir
    document.title = c.meta.title
    setMeta('description', c.meta.description)
    setMeta('keywords', 'small business website, web design, web development, online store, booking system')
  }, [lang, c])

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* storage blocked */
    }
  }, [])

  const value = useMemo<I18nValue>(() => ({ lang, dir: c.dir, c, setLang }), [lang, c, setLang])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n must be used inside I18nProvider')
  return value
}
