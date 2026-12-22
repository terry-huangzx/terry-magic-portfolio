// Public portfolio copy shared by the ink and classic views.
const singlekeyTopics = [
  {
    label: 'Risk model',
    lines: [
      'I built a rent-default scorecard from about 1,400 contracts and roughly 250 credit, application and income variables. SingleKey used it to set Rent Guarantee pricing tiers.',
      'It beat nine alternatives, with a cross-validated Gini of 0.60 versus 0.36 for credit score alone.',
      'I showed leadership that the highest-risk group represented roughly 20% of tenants but accounted for 70% of defaults.'
    ]
  },
  {
    label: 'Analytics',
    lines: [
      'I built Grafana dashboards using SQL and PostgreSQL to track marketing KPIs and realtor partnerships across nearly 10,000 accounts.',
      'I monitored unusual account activity and tracked the cost, volume and pass rates of AI document checks.',
      'I delivered 30+ analyses for leadership and business teams on pricing, attribution, lifetime value, conversion, drop-off and affiliate payouts.'
    ]
  },
  {
    label: 'Data quality',
    lines: [
      'I standardized definitions for first purchases, paid vs. free transactions, customer segments and currency-adjusted pre-tax revenue.',
      'I fixed missing-value errors and stopped partner transactions from inflating first-purchase counts.',
      'I extracted tradelines from credit bureau XML in S3. I also built a benchmark of hundreds of documents to test an AI fraud model, which flagged dozens for review.'
    ]
  },
  {
    label: 'Backend',
    lines: [
      'I traced duplicate claims, missing profile data, checkout failures and misclassified signups to their causes in Django and Next.js.',
      'I built ETL pipelines in Python and PostgreSQL and wrote a Django command with a schema migration, dry runs and idempotent retries to import hundreds of claim files.',
      'I investigated user reports with Sentry, Hotjar and SQL, submitted fixes and shared diagnoses with engineering.'
    ]
  }
]

// EXPERIENCES — five career acts
export const experiences = [
  {
    id: 'singlekey',
    topics: singlekeyTopics,
    type: 'exp',
    suit: 'A',
    suitGlyph: '♠',
    tag: 'Analytics · Now',
    accent: '#f5d77a',
    title: 'Data Analyst',
    subtitle: 'SingleKey',
    period: 'Jun 2026 — Present',
    location: 'Toronto · Hybrid',
    summary: 'I build ETL pipelines, model rent-default risk and monitor data quality.',
    details: singlekeyTopics.flatMap(topic => topic.lines),
    current: true
  },
  {
    id: 'lenovo',
    highlights: [
      'I trained YOLO detectors and CNNs for Game Mode on Lenovo PCs. They recognized game elements in real time with over 85% accuracy.',
      'I annotated 5,000+ gameplay images and videos and built a Python and SQL pipeline for 20,000+ records.',
      'I compared PyTorch models using per-class metrics, confusion matrices and snapshots of missed detections.'
    ],
    type: 'exp',
    suit: 'K',
    suitGlyph: '♥',
    tag: 'CV · Internship',
    accent: '#f0abfc',
    title: 'Computer Vision Intern',
    subtitle: 'Lenovo Group Ltd.',
    period: 'May 2025 — Aug 2025',
    location: 'Beijing',
    summary:
      'Trained YOLO-based detectors and CNNs for an AI-powered Game Mode on Lenovo PCs — real-time recognition with >85% accuracy.',
    details: [
      'Supported development of an AI-powered Game Mode for Lenovo PCs by training and fine-tuning YOLO-based detectors and CNNs in PyTorch, achieving real-time recognition of in-game elements with >85% accuracy.',
      'Collected, handled, and annotated 5k+ gameplay videos/images using Pillow, Labelme/Labelimg, and OpenCV.',
      'Built a Python + SQL data pipeline (20k+ records) to support reproducible experiments and real-time analytics.',
      'Implemented evaluation scripts (per-class metrics, confusion matrices, failure-case snapshots) to compare model variants and surface edge cases — helping the team iterate faster on architecture and in-game UX.'
    ]
  },
  {
    id: 'cmb',
    highlights: [
      'I used Python and SQL to trace inconsistencies in private banking transactions and validate the records.',
      'I maintained the client database and prepared account activity summaries for relationship managers.'
    ],
    type: 'exp',
    suit: 'Q',
    suitGlyph: '♣',
    tag: 'Banking · Internship',
    accent: '#9fe1cb',
    title: 'Data Support Intern',
    subtitle: 'China Merchants Bank',
    period: 'Jun 2024 — Aug 2024',
    location: 'Shenzhen',
    summary:
      'Cleaned transaction data, automated inconsistency tracing, and prepared activity summaries for private-banking relationship managers.',
    details: [
      'Helped manage private client accounts by tracking transaction records; maintained internal client database and prepared account-activity summaries for relationship managers.',
      'Cleaned and validated transaction data; automated inconsistency tracing with Python/SQL.',
      'Provided data support for client relationship managers and internal service teams.'
    ]
  },
  {
    id: 'fab',
    highlights: [
      'I built and maintained the boutique’s website with Python, HTML, CSS and JavaScript, tracking over 1,000 user interactions.',
      'I analyzed engagement and designed promotional content for social media.'
    ],
    type: 'exp',
    suit: 'J',
    suitGlyph: '♦',
    tag: 'Web · 2-yr',
    accent: '#85b7eb',
    title: 'Data & Web Analytics Intern',
    subtitle: 'Fab Party Boutique',
    period: 'Feb 2023 — Feb 2025',
    location: 'Toronto',
    summary:
      'Built & maintained the company website tracking 1,000+ user interactions, plus designed promo content across socials.',
    details: [
      'Developed and maintained website using Python, HTML/CSS, and JavaScript, tracking 1,000+ user interactions.',
      'Analyzed engagement and designed digital promotional content across social media platforms.'
    ]
  },
  {
    id: 'cssa',
    highlights: [
      'I used Python and Excel to track performance for 100+ student members.',
      'I built dashboards and maintained the website so student leaders could review event participation.',
      'I measured each department’s output to help set annual goals and plan rewards.'
    ],
    type: 'exp',
    suit: '10',
    suitGlyph: '♠',
    tag: 'Student union · Ongoing',
    accent: '#afa9ec',
    title: 'Data Analyst',
    subtitle: 'CSSA Student Union, U of T',
    period: 'Sep 2023 — Present',
    location: 'Toronto',
    summary:
      'Performance metrics & reporting for 100+ student members — dashboards that translate data into decisions.',
    details: [
      'Built performance metrics and reporting using Python/Excel for 100+ student members.',
      'Created dashboards and maintained website to track participation and event performance for non-technical leadership.',
      'Quantified department output and contributed to yearly planning, reward mechanism, and goal-setting.'
    ]
  }
]

// PROJECTS — ten tricks from the deck
export const projects = [
  {
    id: 'housing',
    blurb: 'I built a Python and SQL pipeline for 10,000+ Toronto housing records. XGBoost cut RMSE by 15% against the baseline. I used K-means to identify five housing zones and mapped price trends with Streamlit and Folium.',
    type: 'proj',
    suit: 'A',
    suitGlyph: '♠',
    tag: 'Python · ML',
    accent: '#5b8def',
    title: 'Toronto Housing Price Prediction',
    subtitle: 'XGBoost · Streamlit · Folium',
    summary:
      'End-to-end ML pipeline on 10k+ records with adjusted R² of 0.89.',
    details: [
      'Built full pipeline: data cleaning, geo-feature engineering, model training on 10k+ records. Adjusted R² = 0.89.',
      'Compared FFNN, Random Forest, XGBoost — selected XGBoost, cutting RMSE 15% vs. baseline.',
      'K-Means clustering segmented 5 geographic zones, improving local accuracy.',
      'Integrated crime, school, and transit data — boosted explanatory power 12%.',
      'Delivered an interactive Streamlit + Folium dashboard with dynamic maps.'
    ],
    link: 'https://github.com/terry-huangzx/SDSS-Datathon-Project'
  },
  {
    id: 'music',
    blurb: 'Explore 600+ concerts across six North American cities. Pick a city to see its genres and venues, with a spinning record that moves to the beat.',
    type: 'proj',
    suit: 'K',
    suitGlyph: '♥',
    tag: 'D3 · JS',
    accent: '#e24b4a',
    title: 'Urban Music Pulse',
    subtitle: 'Interactive city-music visualization',
    summary:
      'Interactive viz comparing live music scenes across 6 North American cities.',
    details: [
      'Multi-layered visualization of 600+ concert events, genres, and venue distributions.',
      'Vinyl-record aesthetic with real-time beat synchronization via Web Audio.',
      'Click any city to dive into its genre DNA and top venues.'
    ],
    link: 'https://github.com/terry-huangzx/City_music_analysis'
  },
  {
    id: 'uno',
    blurb: 'A multiplayer card game that runs in the terminal. A TCP server keeps each player’s hand, the turn order and special cards in sync.',
    type: 'proj',
    suit: 'Q',
    suitGlyph: '♣',
    tag: 'C · Sockets',
    accent: '#9fe1cb',
    title: 'UNO, Multiplayer',
    subtitle: 'Terminal-based UNO over TCP',
    summary:
      'Terminal UNO with TCP socket networking. Pure C, multiple concurrent players.',
    details: [
      'Full UNO game logic with TCP socket programming in C.',
      'Concurrent multi-player real-time state synchronization.',
      'Edge cases: skip, reverse, draw-two, wild, and win detection.'
    ],
    link: 'https://github.com/terry-huangzx/UNO'
  },
  {
    id: 'gearup',
    blurb: 'I built a Java app for Ontario’s G1 driving test. Learners can take mock exams and track their progress. I separated the interface from data storage and integrated an API to validate email addresses.',
    type: 'proj',
    suit: 'J',
    suitGlyph: '♦',
    tag: 'Java · GUI',
    accent: '#ef9f27',
    title: 'GearUp — G1 Prep',
    subtitle: 'Ontario G1 study & test platform',
    summary:
      'Comprehensive Ontario G1 road test prep platform with progress tracking and study modes.',
    details: [
      'Java GUI with account creation, history, progress tracking, and test/study modes.',
      'Clean architecture & SOLID principles with decoupled storage backend.',
      'Integrated external API for email validation and personalized feedback.'
    ],
    link: 'https://github.com/terry-huangzx/GearUp'
  },
  {
    id: 'drmario',
    blurb: 'I recreated the puzzle game in MIPS assembly, from the bitmap display to the logic for falling capsules, matching colours and scoring.',
    type: 'proj',
    suit: '10',
    suitGlyph: '♠',
    tag: 'MIPS · Asm',
    accent: '#fac775',
    title: 'Dr. Mario, in MIPS',
    subtitle: 'Bare-metal arcade in assembly',
    summary:
      'Classic Dr. Mario rebuilt entirely in MIPS assembly with bitmap display.',
    details: [
      'Full Dr. Mario in bare MIPS assembly with bitmap display.',
      'Pill physics, virus matching, gravity, and scoring — all from registers.'
    ],
    link: 'https://github.com/terry-huangzx/drmario-mips'
  },
  {
    id: 'json-tool',
    blurb: 'Open a JSON annotation file to see the bounding boxes on each image. Draw or adjust boxes, then save the changes back to JSON.',
    type: 'proj',
    suit: '9',
    suitGlyph: '♥',
    tag: 'JS · Tooling',
    accent: '#ed93b1',
    title: 'JSON Annotation Tool',
    subtitle: 'JSON reader and annotation editor',
    summary:
      'Read JSON files, review image annotations and edit bounding boxes in a desktop app.',
    details: [
      'Built for CV workflows: image preview, JSON editing, batch processing.',
      'Bounding-box creation/editing for training datasets.'
    ],
    link: 'https://github.com/terry-huangzx/json_annotation_tool'
  },
  {
    id: 'event',
    blurb: 'A video annotation tool for computer vision datasets. Record events as they happen, review their timestamps and export the labels.',
    type: 'proj',
    suit: '8',
    suitGlyph: '♣',
    tag: 'Python · Tk',
    accent: '#9fe1cb',
    title: 'Event Recorder',
    subtitle: 'Timestamped video annotator',
    summary:
      'Video event annotation tool — Python + Tkinter for timestamped labeling.',
    details: [
      'Desktop GUI for annotating events at precise timestamps.',
      'Designed for CV data labeling with export support.'
    ],
    link: 'https://github.com/terry-huangzx/event_recorder'
  },
  {
    id: 'magic-portfolio',
    blurb: 'The original version of this portfolio turned projects and experience into two interactive decks, with CSS card flips and hand-built canvas effects.',
    type: 'proj',
    suit: '7',
    suitGlyph: '♦',
    tag: 'React · Vite',
    accent: '#f5d77a',
    title: 'Magic Portfolio',
    subtitle: 'The very site you are on',
    summary:
      'A magic-themed personal portfolio — fanned card decks, 3D flips, custom cursor, confetti on every reveal.',
    details: [
      'React 18 + Vite, hand-rolled CSS (no UI framework). Deployed on Vercel.',
      'Two interactive playing-card decks (Acts + Tricks) with 3D flip, fan layout, and modal draw.',
      'Custom-built blue cursor + spray-trail particle system on HTML5 Canvas.',
      'Confetti engine with physics (gravity, drag, rotation, wobble) firing on every card reveal.',
      'DPR-aware canvas re-calibration so visuals stay aligned across monitors and zoom levels.'
    ],
    link: 'https://github.com/terry-huangzx/terry-magic-portfolio'
  },
  {
    id: 'douyin-filter',
    blurb: 'Analyze comments on Chinese TikTok videos. Filter by region or keyword, highlight overseas comments and export the results to CSV or JSON.',
    type: 'proj',
    suit: '6',
    suitGlyph: '♠',
    tag: 'Python · Flask',
    accent: '#ed93b1',
    title: 'Chinese TikTok Comment IP Filter',
    subtitle: 'Geo-aware comment scraper',
    summary:
      'Filter Chinese TikTok comments by region or keyword and export the results to CSV or JSON.',
    details: [
      'Filters comments by geographic region with automatic highlighting of overseas IPs.',
      'Python integration for Chinese TikTok comments.',
      'Dual modes: automatic scraping and manual JSON paste, both exporting to JSON/CSV.',
      'Flask backend + gmssl / PyCryptodome for crypto operations.'
    ],
    link: 'https://github.com/terry-huangzx/douyin-comment-ip-filter'
  },
  {
    id: 'invoice-dashboard',
    blurb: 'A dashboard for creating, updating and searching invoices. It uses server-side validation, a Postgres database and URL-based pagination.',
    type: 'proj',
    suit: '5',
    suitGlyph: '♥',
    tag: 'Next.js · Postgres',
    accent: '#9fe1cb',
    title: 'Invoice Dashboard',
    subtitle: 'Full-stack Next.js 15 app',
    summary:
      'A full-stack invoice management dashboard showcasing modern Next.js development practices.',
    details: [
      'Next.js 15 + React 19 + TypeScript + Tailwind, deployed on Vercel with Postgres.',
      'Complete CRUD on invoices with server-side form validation.',
      'Debounced search + URL-based pagination state.',
      'NextAuth.js authentication with bcrypt-hashed passwords and secure sessions.'
    ],
    link: 'https://github.com/terry-huangzx/vercel-react-web'
  }
]

export const skills = [
  {
    vol: 'Vol. I',
    title: 'Languages I write in',
    tags: ['Python', 'Java', 'C', 'C++', 'SQL', 'R', 'SAS', 'MIPS', 'JavaScript']
  },
  {
    vol: 'Vol. II',
    title: 'ML & Computer Vision',
    tags: ['PyTorch', 'scikit-learn', 'OpenCV', 'Pillow', 'YOLO', 'XGBoost', 'Labelme', 'Labelimg']
  },
  {
    vol: 'Vol. III',
    title: 'Web & Frontend',
    tags: ['HTML/CSS', 'React', 'D3.js', 'Streamlit', 'Canvas', 'Folium', 'Vite']
  },
  {
    vol: 'Vol. IV',
    title: 'Data & Analytics',
    tags: ['Data Viz', 'Machine Learning', 'Database Mgmt', 'Survey Design', 'Economic Analysis']
  },
  {
    vol: 'Vol. V',
    title: 'Tools & Infra',
    tags: ['Git', 'AWS', 'Linux', 'Photoshop', 'Unit Testing']
  },
  {
    vol: 'Vol. VI',
    title: "Things I'm exploring",
    tags: ['Generative models', '3D viz', 'Japanese', 'Stage magic']
  }
]

// The three opening lines also serve as accessible text without WebGL.
export const profile = {
  name: 'Terry Huang',
  focus: 'Data Engineering',
  studies: ['Computer Science', 'Statistical Science', 'Economics']
}

export const about = {
  location: 'Toronto, Canada',
  bio: [
    'As a data analyst at SingleKey, I build data pipelines with Python and PostgreSQL and model the risk of missed rent payments.',
    'SingleKey used my scorecard to set Rent Guarantee pricing tiers. The highest-risk group included about 20% of tenants and accounted for 70% of defaults.',
    'Before SingleKey, I trained computer vision models at Lenovo. I study statistics, computer science and economics at the University of Toronto.'
  ],
  credentials: [
    {mark:'medal', title:'Governor General’s Academic Medal', detail:'2022–2023'},
    {mark:'cap', title:'Dean’s List', detail:'University of Toronto · Every year'},
    {mark:'certificate', title:'RCM Level 10', detail:'Piano & Theory'}
  ],
  interests: {
    title: 'My interests',
    labels: ['Piano', 'Books', 'Magic'],
    intro: 'At the piano, I love the hush between two notes. One still lingers in the ear, the other in the imagination. I find that same hush in card magic, a breath before I turn over your card.',
    books: 'One lifetime has never felt quite enough. Every book lets me inhabit another consciousness, another time, another possibility of being. Two works I hold especially close are',
    chinese: 'The Temple of Earth and Me',
    western: 'Slaughterhouse-Five',
    pianoHint: 'Each of the thirteen keys deals a heart.'
  },
  languages: [['English','IELTS 7.5'],['Mandarin','Native'],['Japanese','Beginner']],
  links: [
    {label:'Email',href:'mailto:terryzx.huang@mail.utoronto.ca'},
    {label:'GitHub',href:'https://github.com/terry-huangzx'},
    {label:'LinkedIn',href:'https://www.linkedin.com/in/terry-zixiang-huang'}
  ]
}

export const university = {
  name: 'University of Toronto',
  dates: 'Sep 2022 – Aug 2027',
  cgpa: '3.93',
  fields: [
    {
      name: 'Computer Science', degree: 'Major', icon: 'laptop',
      related: 'Software engineering · Artificial intelligence · Computer vision',
      courses: ['Software Design', 'Data Structures & Algorithms', 'Artificial Intelligence', 'Computer Vision',
        'Database Management', 'Computer Organization', 'Systems Programming']
    },
    {
      name: 'Statistical Science', degree: 'Specialist', focus: 'Economy Focus', icon: 'gaussian',
      related: 'Machine learning · Data analysis · Visualization',
      courses: ['Probability', 'Statistics and Data Analysis', 'Machine Learning', 'Data Visualization', 'Survey Design',
        'Time Series', 'Multivariate Analysis']
    },
    {
      name: 'Economics', degree: 'Minor', icon: 'bank',
      related: 'Economic analysis · Finance',
      courses: ['Microeconomics', 'Macroeconomics', 'Financial Economics']
    }
  ]
}

// Each skill points to a specific piece of work, or a field when there is
// no public example. Keep the labels in sync with the deck's own titles.
export const toolkit = [
  {name:'Languages', items:[
    ['Python','singlekey'], ['Java','gearup'], ['C','uno'], ['SQL','singlekey'],
    ['R',null,'Statistical analysis'], ['SAS',null,'Data management and statistical analysis']
  ]},
  {name:'Data & AI', items:[
    ['PyTorch','lenovo'], ['scikit-learn',null,'Machine learning'], ['OpenCV','lenovo'],
    ['Labelme / LabelImg','lenovo'], ['Grafana','singlekey'], ['Streamlit','housing']
  ]},
  {name:'Web', items:[
    ['Django','singlekey'], ['PostgreSQL','invoice-dashboard'], ['HTML / CSS','fab'],
    ['JavaScript','json-tool'], ['React','magic-portfolio'], ['Next.js','invoice-dashboard']
  ]},
  {name:'Tools', items:[
    ['Git',null,'Version control'], ['AWS','singlekey'], ['Linux',null,'Systems programming'],
    ['Sentry','singlekey'], ['Photoshop',null,'Graphic design'], ['Unit testing',null,'Software design']
  ]}
]
