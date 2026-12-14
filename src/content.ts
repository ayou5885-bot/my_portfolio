export type Lang = 'ar' | 'fr' | 'en'
export type Localized<T = string> = Record<Lang, T>

export type CaseStudy = {
  problem: Localized
  approach: Localized
  result: Localized
}

export type Project = {
  slug: string
  name: Localized
  latin: string
  category: Localized
  year: string
  url: string
  shot: string
  tone: string
  /** One sentence: the business problem. */
  problem: Localized
  /** One sentence: what the build does about it. */
  result: Localized
  caseStudy: CaseStudy
  stack: string[]
}

/**
 * Four featured builds. Ordered on purpose:
 * strongest first, second strongest last.
 */
export const projects: Project[] = [
  {
    slug: 'lumea',
    name: { ar: 'لوميا', fr: 'LUMÉA', en: 'LUMÉA' },
    latin: 'LUMÉA',
    category: { ar: 'متجر إلكتروني', fr: 'Boutique en ligne', en: 'Online store' },
    year: '2026',
    url: 'https://lumea-ruby.vercel.app/',
    shot: '/shots/lumea.webp',
    tone: '#C9A227',
    problem: {
      ar: 'متجر عطور فاخر كان يبيع عبر رسائل إنستغرام فقط: كل طلب يحتاج ردًّا يدويًّا، وسعر التوصيل يُخمَّن في كل مرة.',
      fr: 'Une boutique de parfums de luxe vendait uniquement par messages Instagram : chaque commande demandait une réponse manuelle et les frais de livraison étaient devinés.',
      en: 'A luxury fragrance shop sold only through Instagram messages, so every order needed a manual reply and every delivery price was a guess.',
    },
    result: {
      ar: 'متجر يُكمل الطلب ويحسب التوصيل لكل ولاية ويؤكّده، فلا يحتاج المشتري إلى سؤال أحد.',
      fr: 'Une boutique qui prend la commande complète, calcule la livraison par wilaya et la confirme : l’acheteur n’a plus à demander un prix.',
      en: 'A store that takes the whole order, calculates delivery per wilaya and confirms it, so the buyer never has to ask for a price.',
    },
    caseStudy: {
      problem: {
        ar: 'تبيع لوميا العطور والعناية إلى 58 ولاية، وكانت الطلبات تصل كرسائل: صورة منتج ثم محادثة طويلة عن المقاس والسعر والتوصيل. لا شيء يُسجَّل، وكثير من المشترين يغادرون قبل أن يتّضح السعر.',
        fr: 'LUMÉA vend des parfums et des soins dans 58 wilayas. Les commandes arrivaient en messages : une photo du produit, puis une longue discussion sur le format, le prix et la livraison. Rien n’était enregistré, et beaucoup d’acheteurs partaient avant de connaître le prix.',
        en: 'LUMÉA sells perfume and skincare to 58 wilayas. Orders arrived as messages: a photo of a product, then a long thread about size, price and delivery. Nothing was recorded, and many buyers left before the price was clear.',
      },
      approach: {
        ar: 'بنيت الكتالوج أولًا، ثم صفحة منتج تجيب عن المقاس والسعر والتوصيل في شاشة واحدة. تحسب السلة التوصيل حسب الولاية، والدفع عند الاستلام هو الخيار الافتراضي. كل حالة خطأ تقول ما الخطوة التالية بلغة المشتري.',
        fr: 'J’ai construit le catalogue d’abord, puis une fiche produit qui répond au format, au prix et à la livraison sur un seul écran. Le panier calcule la livraison par wilaya et le paiement à la livraison est le choix par défaut. Chaque erreur indique la prochaine étape, dans la langue de l’acheteur.',
        en: 'I built the catalogue first, then a product page that answers size, price and delivery on one screen. The cart calculates delivery by wilaya, and cash on delivery is the default. Every error state says what to do next, in the buyer’s language.',
      },
      result: {
        ar: 'يمكن للمشتري الآن الانتقال من المنتج إلى طلب مؤكَّد دون مراسلة أحد. ويرى صاحب المتجر كل طلب مع العنوان وسعر التوصيل والإجمالي محسوبًا مسبقًا.',
        fr: 'L’acheteur passe désormais du produit à une commande confirmée sans écrire à personne. Le gérant voit chaque commande avec l’adresse, les frais et le total déjà calculés.',
        en: 'A buyer can now go from a product to a confirmed order without messaging anyone. The owner sees each order with the address, the delivery fee and the total already worked out.',
      },
    },
    stack: ['Order flow', 'Delivery pricing', 'Cash on delivery', 'AR/FR'],
  },
  {
    slug: 'tarab',
    name: { ar: 'طَرَب', fr: 'TARAB', en: 'TARAB' },
    latin: 'TARAB RECORDS',
    category: { ar: 'موقع علامة', fr: 'Site de marque', en: 'Brand site' },
    year: '2026',
    url: 'https://tarab-psi.vercel.app/',
    shot: '/shots/tarab.webp',
    tone: '#C8F751',
    problem: {
      ar: 'دار أسطوانات لديها إصدارات وفنانون واستوديو تسجيل، لكن دون مكان واحد يعرضها ويستقبل الحجوزات.',
      fr: 'Un label indépendant avait des sorties, des artistes et un studio, mais aucun endroit unique pour les montrer et prendre les réservations.',
      en: 'An independent label had releases, artists and a recording studio, but no single place to show them or take bookings.',
    },
    result: {
      ar: 'موقع علامة يعرّف بالدار ويحوّل الاهتمام بالاستوديو إلى طلب حجز.',
      fr: 'Un site de marque qui présente le label et transforme l’intérêt pour le studio en demande de réservation.',
      en: 'A brand site that presents the label and turns interest in the studio into a booking request.',
    },
    caseStudy: {
      problem: {
        ar: 'تدير طَرَب دار أسطوانات وقائمة فنانين واستوديو تسجيل في الجزائر العاصمة. الموسيقى كانت على المنصّات الاجتماعية، وحجوزات الاستوديو تصل بالكلام، ولم تكن هناك صفحة تُرسل إلى صحفي أو شريك.',
        fr: 'TARAB gère un label, une liste d’artistes et un studio d’enregistrement à Alger. La musique vivait sur les réseaux, les réservations du studio arrivaient par bouche-à-oreille, et aucune page ne pouvait être envoyée à un journaliste ou un partenaire.',
        en: 'TARAB runs a record label, a roster of artists and a recording studio in Algiers. The music lived on social platforms, studio bookings arrived by word of mouth, and there was no page to send a journalist or a partner.',
      },
      approach: {
        ar: 'بنيت الهوية والموقع معًا: نظام تحريري واحد يغطّي الإصدارات والفنانين والجولات والاستوديو. العربية والفرنسية تعملان جنبًا إلى جنب مع RTL مضبوط. صفحة الاستوديو تنتهي بنموذج طلب، لا برقم هاتف.',
        fr: 'J’ai construit l’identité et le site ensemble : un système éditorial unique pour les sorties, les artistes, les tournées et le studio. L’arabe et le français cohabitent avec un RTL rigoureux. La page studio se termine par une demande, pas par un numéro de téléphone.',
        en: 'I built the identity and the site together: one editorial system that covers releases, artists, tours and the studio. Arabic and French work side by side, with right-to-left handled properly. The studio page ends in a request form, not a phone number.',
      },
      result: {
        ar: 'رابط واحد الآن يشرح الدار، ويعرض الإصدارات الحالية، ويستقبل طلب استوديو مع التواريخ ونوع المشروع.',
        fr: 'Un seul lien explique maintenant le label, montre les sorties du moment et reçoit une demande de studio avec les dates et le type de projet.',
        en: 'One link now explains the label, shows the current releases, and takes a studio request with dates and project type attached.',
      },
    },
    stack: ['Brand system', 'Editorial pages', 'Studio request', 'AR/FR'],
  },
  {
    slug: 'nahj',
    name: { ar: 'نَهْج', fr: 'NAHJ', en: 'NAHJ' },
    latin: 'NAHJ ARCHITECTURE',
    category: { ar: 'معرض أعمال', fr: 'Portfolio d’architecture', en: 'Architecture portfolio' },
    year: '2026',
    url: 'https://nahj-theta.vercel.app/',
    shot: '/shots/nahj.webp',
    tone: '#D9452A',
    problem: {
      ar: 'مكتب عمارة يملك أعمالًا قوية وموقعًا ضعيفًا، فكان يخسر أمام مكاتب صورها أفضل وأبنيتها ليست كذلك.',
      fr: 'Une agence d’architecture avait de beaux projets et un site faible : elle perdait face à des agences mieux photographiées, pas meilleures.',
      en: 'An architecture studio had strong work and a weak website, so it kept losing to studios with better photos and no better buildings.',
    },
    result: {
      ar: 'معرض أعمال هادئ يضع العمل في المقدّمة ويحوّل الزيارة إلى طلب مشروع.',
      fr: 'Un portfolio calme qui met le travail devant et transforme une visite en brief de projet.',
      en: 'A calm portfolio that puts the work first and turns a visit into a project brief.',
    },
    caseStudy: {
      problem: {
        ar: 'يصمّم نَهْج مساكن وفضاءات ثقافية وعمليات ترميم. الموقع القديم كان يعرض صورًا صغيرة، ويخلط المشاريع، ولا يمنح الزائر طريقة لبدء حديث غير عنوان بريد.',
        fr: 'NAHJ conçoit des logements, des espaces culturels et des restaurations. L’ancien site montrait de petites images, mélangeait les projets et n’offrait aucun moyen de commencer une discussion à part une adresse e-mail.',
        en: 'NAHJ designs homes, cultural spaces and restorations. The old site showed small images, mixed the projects together, and gave a visitor no way to start a conversation beyond an email address.',
      },
      approach: {
        ar: 'صار العمل هو الواجهة: صور كبيرة، مشروع واحد في كل شاشة، وملاحظة قصيرة عن القرار خلف كل مشروع. نموذج الطلب يسأل ثلاثة أسئلة في المرة، فلا يواجه الزائر صندوقًا فارغًا طويلًا.',
        fr: 'Le travail est devenu l’interface : grandes images, un projet par écran, et une courte note sur la décision derrière chacun. Le formulaire pose trois questions à la fois, pour éviter la longue zone vide.',
        en: 'The work became the interface: large images, one project per screen, and a short note on the decision behind each one. The brief form asks three questions at a time, so a visitor never faces a long empty box.',
      },
      result: {
        ar: 'أصبح للمكتب معرض يمكن إرساله إلى عميل قبل الاجتماع، وكل استفسار يصل كطلب فيه نوع المشروع ونطاق الميزانية والتاريخ.',
        fr: 'L’agence a maintenant un portfolio à envoyer avant un rendez-vous, et chaque demande arrive avec un type de projet, une fourchette de budget et une date.',
        en: 'The studio now has a portfolio it can send before a meeting, and every enquiry arrives as a brief with a project type, a budget range and a date.',
      },
    },
    stack: ['Case studies', 'Brief form', 'Large imagery', 'Mobile flow'],
  },
  {
    slug: 'cod-seller',
    name: { ar: 'COD Manager', fr: 'COD Manager', en: 'COD Manager' },
    latin: 'COD MANAGER',
    category: { ar: 'نظام إدارة', fr: 'Système de gestion', en: 'Operations system' },
    year: '2026',
    url: 'https://cod-seller-v769.vercel.app/',
    shot: '/shots/cod-seller.webp',
    tone: '#0F766E',
    problem: {
      ar: 'بائع بالدفع عند الاستلام كان يسجّل الطلبات في دفتر، فكانت المرتجعات وأسعار التوصيل تأكل الربح بهدوء.',
      fr: 'Un vendeur en paiement à la livraison notait ses commandes dans un cahier : les retours et les frais de livraison mangeaient la marge en silence.',
      en: 'A cash-on-delivery seller tracked orders in a notebook, so returns and delivery costs quietly ate the profit.',
    },
    result: {
      ar: 'لوحة واحدة تُظهر الربح الحقيقي لكل طلب ونسبة التأكيد، من الطلب إلى التحصيل.',
      fr: 'Un tableau de bord qui montre le vrai profit par commande et le taux de confirmation, de la commande à l’encaissement.',
      en: 'One dashboard that shows the real profit per order and the confirmation rate, from order to collection.',
    },
    caseStudy: {
      problem: {
        ar: 'بائع الدفع عند الاستلام يؤكّد كل طلب بالهاتف، ثم يشحنه، ثم ينتظر تحصيل المبلغ. بدون نظام، المرتجعات غير مرئية، وأسعار التوصيل موزّعة في دفتر، ولا يعرف صاحب المتجر أي منتج يربح فعلًا.',
        fr: 'Le vendeur confirme chaque commande par téléphone, l’expédie, puis attend l’encaissement. Sans système, les retours sont invisibles, les frais de livraison sont éparpillés dans un cahier, et le gérant ne sait pas quel produit rapporte vraiment.',
        en: 'A cash-on-delivery seller confirms every order by phone, ships it, then waits for the courier to collect. Without a system, returns are invisible, delivery fees are spread across a notebook, and the owner cannot tell which product actually makes money.',
      },
      approach: {
        ar: 'نمذجت دورة حياة الطلب كاملة أولًا: تأكيد، شحن، تسليم، إرجاع. بُنيت اللوحة فوق هذا النموذج، فصار رقم الأعمال والربح الصافي ونسب التأكيد والإرجاع من الأرقام نفسها. تُحدَّد أسعار التوصيل لكل ولاية، ويتحرّك المخزون عند الشحن لا عند إنشاء الطلب.',
        fr: 'J’ai d’abord modélisé tout le cycle de vie : confirmation, expédition, livraison, retour. Le tableau de bord s’appuie sur ce modèle, donc chiffre d’affaires, marge nette, confirmation et retours viennent des mêmes chiffres. Les frais sont fixés par wilaya, et le stock bouge à l’expédition, pas à la création.',
        en: 'I modelled the full order lifecycle first: confirmation, shipping, delivery, return. The dashboard sits on top of that model, so revenue, net profit, confirmation and return rates all come from the same numbers. Delivery fees are set per wilaya, and stock moves when an order ships, not when it is created.',
      },
      result: {
        ar: 'يرى صاحب المتجر الربح الصافي لكل طلب ولكل منتج، ويكتشف الولايات الخاسرة، ويغلق الشهر بتقرير بدل التخمين.',
        fr: 'Le gérant voit la marge nette de chaque commande et de chaque produit, repère les wilayas qui perdent de l’argent et clôture le mois avec un rapport au lieu d’une estimation.',
        en: 'The owner can see the net profit of each order and each product, spot the wilayas that lose money, and close the month with a report instead of a guess.',
      },
    },
    stack: ['Order lifecycle', 'Profit per order', 'Delivery fees', 'Reports'],
  },
]

export type Service = {
  key: 'web' | 'store' | 'booking' | 'care'
  title: Localized
  /** One line: the benefit, not the feature. */
  benefit: Localized
  includes: Localized<string[]>
}

export const services: Service[] = [
  {
    key: 'web',
    title: { ar: 'موقع يبني الثقة', fr: 'Un site qui inspire confiance', en: 'A website that earns trust' },
    benefit: {
      ar: 'موقع واضح يجيب عن الأسئلة الثلاثة لكل زائر: ماذا تفعل، لمن، وما الخطوة التالية.',
      fr: 'Un site clair qui répond aux trois questions de chaque visiteur : ce que vous faites, pour qui, et quoi faire ensuite.',
      en: 'A clear site that answers the three questions every visitor has: what you do, who it is for, and what to do next.',
    },
    includes: {
      ar: ['تحرير نصوصك', 'من 5 إلى 7 صفحات أو صفحة طويلة', 'فحص الجوال والسرعة', 'النشر و30 يومًا من الإصلاحات'],
      fr: ['Réécriture de vos textes', '5 à 7 pages ou une page longue', 'Contrôle mobile et vitesse', 'Mise en ligne et 30 jours de correctifs'],
      en: ['Rewrite of your text', '5 to 7 pages or one long page', 'Mobile and speed check', 'Launch and 30 days of fixes'],
    },
  },
  {
    key: 'store',
    title: { ar: 'متجر يُكمل البيع', fr: 'Une boutique qui termine la vente', en: 'A store that finishes the sale' },
    benefit: {
      ar: 'متجر يُكمل فيه الزبون طلبه على الهاتف في ثلاث خطوات، دون أن يتّصل بك.',
      fr: 'Une boutique où le client termine sa commande sur téléphone en trois étapes, sans vous appeler.',
      en: 'A shop your customer can complete on a phone, in three steps, without calling you.',
    },
    includes: {
      ar: ['كتالوج وصفحات منتجات', 'سلة وحساب توصيل', 'الدفع عند الاستلام أو بالبطاقة', 'لوحة طلبات لفريقك'],
      fr: ['Catalogue et fiches produit', 'Panier et calcul de livraison', 'Paiement à la livraison ou par carte', 'Tableau des commandes pour votre équipe'],
      en: ['Catalogue and product pages', 'Cart and delivery pricing', 'Cash on delivery or card', 'Order dashboard for your team'],
    },
  },
  {
    key: 'booking',
    title: { ar: 'حجوزات بلا مكالمات', fr: 'Des réservations sans appels', en: 'Bookings without the phone calls' },
    benefit: {
      ar: 'مسار حجز يملأ مواعيدك بينما تعمل أنت.',
      fr: 'Un parcours de réservation qui remplit votre agenda pendant que vous travaillez.',
      en: 'A booking flow that fills your calendar while you work.',
    },
    includes: {
      ar: ['المواعيد المتاحة والفترات', 'تأكيد بالبريد وواتساب', 'تنبيه قبل الموعد', 'تقويم إدارة بسيط'],
      fr: ['Disponibilités et créneaux', 'Confirmation par e-mail et WhatsApp', 'Rappel avant le rendez-vous', 'Calendrier d’administration simple'],
      en: ['Availability and time slots', 'Email and WhatsApp confirmations', 'Reminder before the appointment', 'A simple admin calendar'],
    },
  },
  {
    key: 'care',
    title: { ar: 'موقع يبقى سريعًا وآمنًا', fr: 'Un site qui reste rapide et sûr', en: 'A site that stays fast and safe' },
    benefit: {
      ar: 'عناية شهرية حتى يبقى الموقع الذي دفعت ثمنه يعمل بعد الإطلاق.',
      fr: 'Un suivi mensuel pour que le site payé continue de fonctionner après la mise en ligne.',
      en: 'Monthly care so the site you paid for keeps working after launch.',
    },
    includes: {
      ar: ['الاستضافة والنطاق', 'نسخ احتياطي وتحديثات أمان', 'تعديلات نصية وصور صغيرة', 'تقرير شهري بلغة مفهومة'],
      fr: ['Hébergement et domaine', 'Sauvegardes et mises à jour de sécurité', 'Petits changements de texte et de photos', 'Un rapport mensuel en langage clair'],
      en: ['Hosting and domain', 'Backups and security updates', 'Small text and photo changes', 'A monthly report in plain English'],
    },
  },
]

export type Step = {
  title: Localized
  body: Localized
  time: Localized
  you: Localized
}

export const process: Step[] = [
  {
    title: { ar: 'نفهم', fr: 'Comprendre', en: 'Discover' },
    body: {
      ar: 'مكالمة قصيرة عن عملك، عميلك، والخطوة التي تريد منه أن يقوم بها. لا نتحدث عن التقنية في هذه المرحلة.',
      fr: 'Un court appel sur votre activité, votre client et l’action que vous attendez de lui. Aucune technologie à ce stade.',
      en: 'One short call about your business, your customer, and the step you want them to take. No technology talk at this stage.',
    },
    time: { ar: '2–3 أيام', fr: '2–3 jours', en: '2–3 days' },
    you: {
      ar: '30 دقيقة في المكالمة، ثم ترسل ثلاثة مواقع تعجبك.',
      fr: '30 minutes d’appel, puis trois sites que vous aimez.',
      en: '30 minutes on the call, then three sites you like.',
    },
  },
  {
    title: { ar: 'نصمّم', fr: 'Concevoir', en: 'Design' },
    body: {
      ar: 'هيكل الصفحات، ثم تصميم الشاشات الأساسية: الصفحة الأولى، صفحة الخدمة، ومسار الطلب أو الحجز.',
      fr: 'La structure des pages, puis le design des écrans clés : accueil, page service, et parcours de commande ou de réservation.',
      en: 'The page structure, then the key screens: home, service page, and the order or booking path.',
    },
    time: { ar: '3–5 أيام', fr: '3–5 jours', en: '3–5 days' },
    you: {
      ar: 'جولة ملاحظات واحدة، في مكان واحد.',
      fr: 'Un seul tour de retours, au même endroit.',
      en: 'One round of feedback, in one place.',
    },
  },
  {
    title: { ar: 'نبني', fr: 'Construire', en: 'Build' },
    body: {
      ar: 'أبني الموقع كاملًا وأختبره على الهاتف وشبكة ضعيفة. ترى نسخة حقيقية على رابط، لا صورًا.',
      fr: 'Je construis le site complet et le teste sur téléphone et réseau faible. Vous voyez une vraie version sur un lien, pas des images.',
      en: 'I build the whole site and test it on a phone and a weak connection. You see a real version on a link, not images.',
    },
    time: { ar: '1–3 أسابيع', fr: '1–3 semaines', en: '1–3 weeks' },
    you: {
      ar: 'ترسل النصوص والصور والشعار، ثم تعطي موافقة واحدة.',
      fr: 'Vous envoyez textes, photos et logo, puis une seule validation.',
      en: 'You send text, photos and logo, then one approval.',
    },
  },
  {
    title: { ar: 'ننشر وندعم', fr: 'Lancer et suivre', en: 'Launch and support' },
    body: {
      ar: 'الربط بالنطاق، فحص السرعة والظهور في البحث، ثم 30 يومًا من الإصلاحات المجانية.',
      fr: 'Connexion au domaine, contrôle de vitesse et de référencement, puis 30 jours de correctifs offerts.',
      en: 'Domain connection, speed and search check, then 30 days of free fixes. ',
    },
    time: { ar: '2 أيام + 30 يومًا', fr: '2 jours + 30 jours', en: '2 days + 30 days' },
    you: {
      ar: 'تعطي الموافقة النهائية، وتتعلّم كيف تعدّل النصوص بنفسك.',
      fr: 'Vous validez, puis vous apprenez à modifier vos textes vous-même.',
      en: 'You give final approval, then learn how to edit your own text.',
    },
  },
]

export type Package = {
  key: 'landing' | 'pages' | 'database' | 'system'
  name: Localized
  price: Localized
  body: Localized
  includes: Localized<string[]>
}

export const packages: Package[] = [
  {
    key: 'landing',
    name: { ar: 'صفحة هبوط', fr: 'Page unique', en: 'Landing page' },
    price: { ar: '10.000 دج', fr: '10 000 DA', en: '10,000 DA' },
    body: {
      ar: 'صفحة واحدة تشرح عرضك وتستقبل أول استفسار.',
      fr: 'Une page qui explique votre offre et reçoit la première demande.',
      en: 'One page that explains your offer and takes the first enquiry.',
    },
    includes: {
      ar: ['صفحة طويلة واحدة', 'تحرير النص', 'نموذج تواصل', 'متوافقة مع الهاتف'],
      fr: ['Une page longue', 'Réécriture du texte', 'Formulaire de contact', 'Adaptée au téléphone'],
      en: ['One long page', 'Text edit', 'Contact form', 'Phone-ready layout'],
    },
  },
  {
    key: 'pages',
    name: { ar: 'موقع من عدة صفحات', fr: 'Site de plusieurs pages', en: 'Multi-page website' },
    price: { ar: '15.000 دج', fr: '15 000 DA', en: '15,000 DA' },
    body: {
      ar: 'موقع صغير فيه مجال للخدمات والأعمال والتواصل.',
      fr: 'Un petit site avec de la place pour les services, les réalisations et le contact.',
      en: 'A small site with room for services, work and contact.',
    },
    includes: {
      ar: ['حتى 6 صفحات', 'قائمة وتذييل', 'نموذج تواصل', 'إعداد الظهور في البحث'],
      fr: ['Jusqu’à 6 pages', 'Menu et pied de page', 'Formulaire de contact', 'Réglage du référencement'],
      en: ['Up to 6 pages', 'Menu and footer', 'Contact form', 'Search setup'],
    },
  },
  {
    key: 'database',
    name: { ar: 'موقع بقاعدة بيانات', fr: 'Site avec base de données', en: 'Website with a database' },
    price: { ar: '20.000 دج', fr: '20 000 DA', en: '20,000 DA' },
    body: {
      ar: 'موقع يحفظ البيانات ويسمح للزوار بتسجيل الدخول.',
      fr: 'Un site qui stocke des données et permet aux visiteurs de se connecter.',
      en: 'A site that stores data and lets visitors sign in.',
    },
    includes: {
      ar: ['قاعدة بيانات', 'نظام دخول', 'حسابات مستخدمين', 'وصول إداري'],
      fr: ['Base de données', 'Système de connexion', 'Comptes utilisateurs', 'Accès administrateur'],
      en: ['Database', 'Login system', 'User accounts', 'Admin access'],
    },
  },
  {
    key: 'system',
    name: {
      ar: 'قاعدة بيانات ولوحة تحكم ونظام دخول',
      fr: 'Base de données, panneau et connexion',
      en: 'Database, control panel and login',
    },
    price: { ar: '25.000 دج', fr: '25 000 DA', en: '25,000 DA' },
    body: {
      ar: 'نظام كامل تديره بنفسك من لوحة واحدة.',
      fr: 'Un système complet que vous gérez depuis un seul tableau de bord.',
      en: 'A full system you run yourself from one dashboard.',
    },
    includes: {
      ar: ['قاعدة بيانات', 'دخول وصلاحيات', 'لوحة تحكم', 'تقارير وتصدير'],
      fr: ['Base de données', 'Connexion et rôles', 'Panneau d’administration', 'Rapports et export'],
      en: ['Database', 'Login and roles', 'Control panel', 'Reports and export'],
    },
  },
]
