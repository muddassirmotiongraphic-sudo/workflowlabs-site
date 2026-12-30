// Every product on the site comes from this file. To add a product, add one
// entry here, put its images in /public/products/<slug>/, and (if it is
// downloadable) upload its ZIP in /admin. Pages, cards, footer, sitemap,
// counts and structured data update automatically.

export type ProductStatus = 'available' | 'beta' | 'coming-soon' | 'retired';
export type Platform = 'figma-plugin' | 'figjam-plugin' | 'web-app' | 'desktop-app' | 'script' | 'other';

export type Price =
  | { type: 'free' }
  | {
      type: 'paid';
      amount: number; // whole USD
      currency: 'USD';
      label: string; // e.g. "$29"
      /** Name of the env var holding the Lemon Squeezy variant ID (test and live IDs differ). */
      lemonVariantEnv: string;
    };

export type Product = {
  slug: string;
  name: string;
  status: ProductStatus;
  platform: Platform;
  price: Price;
  version?: string;
  updatedAt?: string;
  expected?: string;
  /** Wrap the purple key phrase in **double asterisks**. */
  tagline: string;
  summary: string;
  description: string;
  features: { icon: string; title: string; text: string }[];
  steps: string[];
  specs: { label: string; value: string }[];
  limits?: string[];
  faq: { q: string; a: string }[];
  media: {
    icon: string;
    logo?: string;
    cover?: string;
    screenshot?: string;
    /** Self-contained interactive demo page in /public, embedded on the product and home pages. */
    demo?: string;
    gallery: { src: string; alt: string }[];
  };
  /** Product-specific install steps. Without it, the standard Figma "Import plugin from manifest" steps are shown. */
  install?: string[];
  changelog: { version: string; date: string; notes: string[] }[];
  featured?: boolean;
  order: number;
  /** Content still waiting for the owner; shown as a notice in development. */
  placeholder?: boolean;
};

export const products: Product[] = [
  {
    slug: 'pdf-pack',
    name: 'PDF Pack',
    status: 'available',
    platform: 'figma-plugin',
    price: { type: 'free' },
    version: '1.4.7',
    updatedAt: '2026-11-30',
    tagline: 'Your frames. One compact **PDF.**',
    summary: 'Export many Figma frames into one multipage PDF in a single click.',
    description:
      'Select your frames — or a whole page — and PDF Pack turns them into one compact, multipage PDF. Pages follow your canvas automatically: each row left to right, then the next row. Small artwork frames inside your slides are skipped, so helper icons never become extra pages. Everything is processed locally inside Figma; nothing is uploaded.',
    features: [
      { icon: 'Files', title: 'One PDF, many frames', text: 'Select frames or use the whole page, then export once.' },
      { icon: 'Rows3', title: 'Follows your canvas', text: 'Pages run row by row, left to right, with arrows for small changes.' },
      { icon: 'Scissors', title: 'Skips small artwork', text: "Tiny helper frames inside your slides don't become extra pages." },
      { icon: 'Layers', title: 'Overlapping artwork', text: 'Optionally include loose layers that sit on top of your frames.' },
      { icon: 'SlidersHorizontal', title: 'Quality presets', text: 'Compact, Balanced or Sharper — plus full control over resolution and JPEG quality.' },
      { icon: 'ShieldCheck', title: 'Private by design', text: 'Runs locally with no network access. No uploads, no account inside Figma.' },
    ],
    steps: [
      'Select your frames in Figma.',
      'Run PDF Pack and choose a quality preset.',
      'Click Export, name the file and download.',
    ],
    specs: [
      { label: 'Pages per PDF', value: 'Up to 250' },
      { label: 'Image size', value: 'Up to 16 megapixels per page' },
      { label: 'Page sizes', value: 'Each page keeps its own size and orientation' },
      { label: 'Processing', value: 'Local, inside Figma — no network access' },
      { label: 'Quality presets', value: 'Compact (1×, 65%) · Balanced (1.5×, 80%) · Sharper (2×, 100%)' },
      { label: 'Theme', value: "Follows Figma's light and dark theme" },
    ],
    limits: [
      'Pages are image-based: text in the PDF is not selectable or searchable, and links are not kept.',
      'Colour is sRGB for screen sharing, not CMYK print.',
      'File size depends on page count and detail.',
    ],
    faq: [
      { q: 'Is my design uploaded anywhere?', a: 'No. Rendering and PDF assembly happen locally inside Figma.' },
      { q: "Why can't I select text in the PDF?", a: 'PDF Pack creates image-based pages so fonts and effects always look exactly right.' },
      { q: 'How are pages ordered?', a: 'By position on the canvas: top row left to right, then the next row. Use the arrows to adjust.' },
      { q: 'A small frame was skipped. How do I export it?', a: 'Select that frame on its own and export it.' },
      { q: 'How do I make the file smaller?', a: 'Use the Compact preset or lower the maximum image edge.' },
    ],
    media: {
      icon: '/products/pdf-pack/icon-128.png',
      cover: '/products/pdf-pack/cover-1920x1080.png',
      screenshot: '/products/pdf-pack/ui-screenshot.png',
      gallery: [
        { src: '/products/pdf-pack/cover-1920x1080.png', alt: 'PDF Pack: your frames, one compact PDF' },
        { src: '/products/pdf-pack/gallery-01-export.png', alt: 'Three Figma frames combined into one multipage PDF' },
        { src: '/products/pdf-pack/gallery-02-quality.png', alt: 'Compact, Balanced and Sharper quality presets' },
        { src: '/products/pdf-pack/gallery-03-smart-selection.png', alt: 'Small artwork frames are skipped automatically' },
      ],
    },
    changelog: [
      {
        version: '1.4.7',
        date: '2026-11-30',
        notes: [
          'New purple design with Space Grotesk headings and a frosted-glass footer.',
          'Small artwork frames are now always skipped.',
          'Pages always follow the canvas, row by row.',
          'Name your file after export, right before downloading.',
        ],
      },
    ],
    featured: false,
    order: 2,
  },
  {
    slug: 'html-bridge',
    name: 'HTML Bridge',
    status: 'available',
    platform: 'figma-plugin',
    price: { type: 'paid', amount: 29, currency: 'USD', label: '$29', lemonVariantEnv: 'LEMONSQUEEZY_VARIANT_HTML_BRIDGE' },
    version: '0.1.8',
    updatedAt: '2026-11-30',
    tagline: 'From HTML **to your canvas.**',
    summary: 'Turn HTML storyboards and pages into editable Figma layers.',
    description:
      "Choose an HTML file — or paste HTML — and HTML Bridge rebuilds it in Figma as editable frames, text and shapes. It detects multiple frames automatically, brings images and supported CSS styling along, and shows exactly what happened in a clear import report. Missing fonts don't stop the import: a fallback is used, and you can restore the originals after installing them.",
    features: [
      { icon: 'PenTool', title: 'Editable layers', text: 'Text, shapes and supported SVGs arrive as real Figma layers.' },
      { icon: 'LayoutGrid', title: 'Multiple frames', text: 'Detects slides automatically, or import the whole page. Pick a range or a CSS selector.' },
      { icon: 'Palette', title: 'Visual details', text: 'Images, gradients, shadows and blur where supported.' },
      { icon: 'Type', title: 'Missing fonts handled', text: 'Falls back to Inter or Arial, then restores originals in one click.' },
      { icon: 'Gauge', title: 'Clear progress', text: 'Live progress, cancel any time, and a saveable import report.' },
      { icon: 'ShieldCheck', title: 'Safe by default', text: 'Scripts in your HTML never run.' },
    ],
    steps: [
      'Choose an HTML file, or paste HTML and attach any local images, CSS and fonts.',
      'Analyze, then click Import to Figma.',
      'Edit your design.',
    ],
    specs: [
      { label: 'HTML size', value: 'Up to 60 MB' },
      { label: 'Supporting assets', value: 'Up to 100 MB' },
      { label: 'Frames', value: 'Auto-detect, whole page, range or CSS selector' },
      { label: 'Layout', value: 'Configurable browser width, height and frame gap' },
      { label: 'Network', value: 'Loads only fonts, styles and images your HTML references' },
    ],
    limits: [
      'Results vary with HTML and CSS support.',
      'Images stay raster images.',
      'Fonts, stylesheets and images your HTML links to are loaded from the internet; nothing is uploaded to Workflow Labs.',
    ],
    faq: [
      { q: 'Does it upload my HTML?', a: 'No. Network access is only used to load fonts, stylesheets and images that your HTML itself references.' },
      { q: 'What if a font is missing?', a: 'Text uses Inter or Arial. Install the original font, then click Restore original fonts.' },
      { q: 'Will JavaScript in my HTML run?', a: 'No. Scripts stay disabled for safety.' },
      { q: 'Can I import only some slides?', a: 'Yes. Set "From frame" and "Through frame", or use a CSS selector.' },
      { q: 'Can I get a refund?', a: 'Yes — see the refund policy for details.' },
    ],
    media: {
      icon: '/products/html-bridge/icon-128.png',
      logo: '/products/html-bridge/logo-transparent.png',
      cover: '/products/html-bridge/gallery-02-html-to-canvas.png',
      screenshot: '/products/html-bridge/ui-screenshot.png',
      gallery: [
        { src: '/products/html-bridge/gallery-02-html-to-canvas.png', alt: 'From HTML to your canvas in three steps' },
        { src: '/products/html-bridge/gallery-01-visual-details.png', alt: 'Images, gradients, shadows and blur come along' },
        { src: '/products/html-bridge/gallery-03-editable-layers.png', alt: 'Text, shapes and SVGs as editable Figma layers' },
        { src: '/products/html-bridge/gallery-04-missing-fonts.png', alt: 'Missing fonts use a fallback and can be restored' },
        { src: '/products/html-bridge/gallery-05-multiple-frames.png', alt: 'Import multiple frames with clear progress' },
      ],
    },
    changelog: [
      {
        version: '0.1.8',
        date: '2026-11-30',
        notes: [
          'New purple design: pill buttons, card sections and a gradient progress bar.',
          'Fonts are embedded so the panel looks the same offline.',
        ],
      },
    ],
    featured: false,
    order: 3,
  },
  {
    slug: 'motionbridge',
    name: 'MotionBridge',
    status: 'available',
    platform: 'figma-plugin',
    price: { type: 'free' },
    version: '50',
    updatedAt: '2026-12-30',
    tagline: 'From Figma to **After Effects**, layer by layer.',
    summary: 'Send Figma designs to After Effects and Illustrator as editable layers.',
    description:
      'Select a frame in Figma, click Send, and MotionBridge rebuilds it in After Effects or Illustrator as editable layers — ready to animate. It works through a small bridge app on your own computer, so your designs go straight from Figma to Adobe without being uploaded anywhere.',
    features: [
      { icon: 'Layers', title: 'Send selection editable', text: 'Your Figma layers arrive in After Effects or Illustrator as editable layers, not a flat picture.' },
      { icon: 'Clapperboard', title: 'New comp from frame', text: 'Turn a Figma frame into an After Effects composition in one click.' },
      { icon: 'FolderTree', title: 'Groups as precomps', text: 'Keep your structure: Figma groups can arrive as precomps in After Effects.' },
      { icon: 'Images', title: 'Send all frames', text: 'Transfer every frame in one go, with live progress and a transfer report.' },
      { icon: 'Image', title: 'Send frame as PNG', text: 'Need a flat image instead? Send any frame as a PNG.' },
      { icon: 'Type', title: 'Font check and cleanup', text: 'Check fonts and clean up hidden artwork before you send.' },
    ],
    steps: [
      'Select a frame in Figma.',
      'Choose After Effects or Illustrator and click "Send selection editable".',
      'Editable layers arrive, ready to animate.',
    ],
    specs: [
      { label: 'Sends to', value: 'Adobe After Effects · Adobe Illustrator' },
      { label: 'Works on', value: 'macOS (Apple Silicon and Intel) · Windows' },
      { label: 'You need', value: 'Figma desktop app, and After Effects or Illustrator' },
      { label: 'Transfer options', value: 'Send selection editable · New comp from frame · Send frame as PNG · Send all frames' },
      { label: 'Processing', value: 'A bridge app on your own computer — nothing is uploaded' },
      { label: 'Help', value: 'Transfer report and one-click feedback report built in' },
    ],
    limits: [
      "Some Figma effects don't have an exact equivalent in After Effects or Illustrator — the transfer report shows anything that needs a look.",
      'MotionBridge needs its bridge app running on your computer; the plugin shows "Connected" when it is ready.',
    ],
    faq: [
      { q: 'Do my designs leave my computer?', a: 'No. MotionBridge sends your design from Figma to a small bridge app on your own computer, which passes it to After Effects or Illustrator. Nothing is uploaded.' },
      { q: 'Which Adobe apps does it work with?', a: 'Adobe After Effects and Adobe Illustrator. Choose the destination in the plugin before you send.' },
      { q: 'Is MotionBridge on Figma Community?', a: 'Not yet. Download it here; the download includes the installer and the Figma plugin.' },
      { q: 'macOS says the installer is from an unidentified developer', a: 'macOS asks once. Open System Settings → Privacy & Security and click Open Anyway, then run the installer again.' },
      { q: 'Something went wrong. How do I report it?', a: 'Click "Save feedback report" in the plugin and email the file to hello@workflowlabs.store with a short description of what happened.' },
    ],
    media: {
      icon: '/products/motionbridge/icon.svg', // replace with the real MotionBridge icon when available
      screenshot: '/products/motionbridge/ui-screenshot.png',
      gallery: [],
    },
    install: [
      'Download MotionBridge and unzip it. Open the README first — it has the full steps for your computer.',
      'Run the installer for your Mac or Windows PC. It installs the MotionBridge bridge app and the After Effects / Illustrator panel, and starts the bridge.',
      'Open After Effects or Illustrator and open the MotionBridge panel from Window → Extensions.',
      'In the Figma desktop app, go to Plugins → Development → Import plugin from manifest… and choose MotionBridge’s manifest.json (the README shows where the installer puts it).',
      'Run MotionBridge in Figma. When it shows "Connected", select a frame and send it.',
    ],
    changelog: [
      {
        version: '49.5',
        date: '2026-12-01',
        notes: ['New Electric Purple Glass interface.', 'Installers for macOS (Apple Silicon and Intel) and Windows.', 'Built-in feedback report.'],
      },
    ],
    /** The flagship: the only product shown in detail on the home page. */
    featured: true,
    order: 1,
  },
];

/** Upcoming products shown in the Coming soon section. Add entries here. */
export const comingSoon: Pick<Product, 'slug' | 'name' | 'summary' | 'platform' | 'expected'>[] = [
  {
    slug: 'grab-it',
    name: 'Grab It',
    platform: 'desktop-app',
    summary: 'A fast download manager for your desktop: speed up, pause, resume and organise your downloads.', // [CONFIRM wording]
    expected: undefined, // e.g. 'Early 2027'
  },
];

export const sorted = (list: Product[]) => [...list].sort((a, b) => a.order - b.order);
export const availableProducts = () => sorted(products.filter((p) => p.status === 'available' || p.status === 'beta'));
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const isPaid = (p: Product) => p.price.type === 'paid';
export const priceLabel = (p: Product) => (p.price.type === 'free' ? 'Free' : p.price.label);
export const platformLabel: Record<Platform, string> = {
  'figma-plugin': 'Figma plugin',
  'figjam-plugin': 'FigJam plugin',
  'web-app': 'Web app',
  'desktop-app': 'Desktop app',
  script: 'Script',
  other: 'Tool',
};

/** Find the product a Lemon Squeezy variant belongs to (variant IDs come from env vars). */
export function productForVariant(variantId: string | number, env: Record<string, string | undefined> = process.env) {
  return products.find((p) => p.price.type === 'paid' && env[p.price.lemonVariantEnv] === String(variantId));
}

export function allChangelog() {
  return products
    .flatMap((p) => p.changelog.map((c) => ({ ...c, product: p })))
    .sort((a, b) => b.date.localeCompare(a.date));
}
