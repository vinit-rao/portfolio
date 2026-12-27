import { useMemo, useState, useEffect, useRef } from 'react';
import projects from '../data/projects';
import { iconUrl } from '../data/toolIcons';
import ProjectExpand, { ProjectInfo } from '../components/ProjectExpand';
import PrinterPanel from '../components/PrinterPanel';
import Logo from '../components/Logo';
import './Home.css';

const abs = (p) => (p ? (p.startsWith('/') || p.startsWith('http') ? p : `/${p}`) : null);

// Loads and plays a preview clip only while it is on screen (saves bandwidth; poster shows until then).
function LazyVideo({ src, poster }) {
    const ref = useRef(null);
    const [near, setNear] = useState(false);
    const reduce = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === 'undefined') { setNear(true); return; }
        const io = new IntersectionObserver(([e]) => {
            if (e.isIntersecting) { setNear(true); if (!reduce) el.play().catch(() => {}); }
            else el.pause();
        }, { rootMargin: '150px' });
        io.observe(el);
        return () => io.disconnect();
    }, [reduce]);
    // autoPlay starts the clip as soon as its source is attached (play() alone fires before that and is rejected).
    return <video ref={ref} src={near ? src : undefined} poster={poster} muted loop playsInline autoPlay={!reduce} preload="none" />;
}

const NAVLINKS = [
    { href: '#work', label: 'Work' },
    { href: '#archive', label: 'Projects' },
    { href: '#about', label: 'About' },
    { href: '#contact', label: 'Contact' },
];

// The clip the previous page load opened on, read once per load.
let LAST_HERO = null;
try { LAST_HERO = localStorage.getItem('vr-last-hero'); } catch { /* private mode */ }

// Fisher-Yates shuffle (returns a copy).
const shuffle = (a) => {
    const arr = a.slice();
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
};
// The seven Selected Work pieces; the order they land in the frames is shuffled per load.
const SELECTED = ['CU Hacking Animation', 'Renault 5 Drift Animation', 'Lighting Showcase', 'Kai LEGO Minifigure',
    "Benny's Frozen Adventure", 'Boxing Day Hangout', 'Mad Typography Edit'];
// Only pieces with a video can take the three autoplaying top frames; image-only pieces (Kai, Boxing Day Hangout) stay in the grid.
const dealSelected = () => {
    const all = SELECTED.map(t => projects.find(p => p.title === t)).filter(p => p && (p.image || p.video));
    const vids = shuffle(all.filter(p => p.video));
    return [...vids.slice(0, 3), ...shuffle([...vids.slice(3), ...all.filter(p => !p.video)])];
};
// Shuffled reel that never opens on the clip the previous load opened on.
const reelOrder = () => {
    const arr = shuffle(REEL_VIDS.map(v => projects.find(p => p.video === v)).filter(Boolean));
    if (arr.length > 1 && arr[0].title === LAST_HERO) {
        const k = 1 + Math.floor(Math.random() * (arr.length - 1));
        [arr[0], arr[k]] = [arr[k], arr[0]];
    }
    return arr;
};

// Longest a hero clip plays before the reel moves on (some source clips run a minute).
const REDUCE_MOTION = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const HERO_MAX_S = 12;

// Curated hero reel — the clips Vinit wants, played in a different order on every page load.
const REEL_VIDS = [
    'videos/blender-car-animation.mp4', // Blender Car Animation
    'videos/renault5-drift.mp4',        // Renault 5 Drift
    'videos/project_15.mp4',            // Mad Typography Edit
    'videos/project_17.mp4',            // Forest Animation
    'videos/project_13.mp4',            // CU Hacking Animation
    'videos/project_28.mp4',            // Mannequin Challenge
    'videos/project_29.mp4',            // Soupcan Test
    'videos/project_14.mp4',            // AE Exercises #1
];

// Two-column toolkit. `s` = simpleicons.org slug (null → falls back to the
// lettered monogram). `core` tools get the red badge.
const TOOLKIT = [
    { group: 'Creative', sub: 'Motion · Design · 3D', items: [
        // motion / video
        { lg: 'adobe-after-effects', m: 'Ae', n: 'After Effects' },
        { lg: 'adobe-premiere', m: 'Pr', n: 'Premiere Pro' },
        { s: 'davinciresolve', ic: 'AEC6E0', m: 'Dv', n: 'DaVinci Resolve' },
        // design
        { lg: 'adobe-photoshop', m: 'Ps', n: 'Photoshop' },
        { lg: 'adobe-lightroom', m: 'Lr', n: 'Lightroom' },
        { lg: 'adobe-illustrator', m: 'Ai', n: 'Illustrator' },
        { lg: 'adobe-indesign', m: 'Id', n: 'InDesign' },
        { lg: 'figma', m: 'Fg', n: 'Figma' },
        { s: 'miro', ic: 'FFD02F', m: 'Mi', n: 'Miro' },
        // 3d
        { lg: 'blender', m: 'Bl', n: 'Blender' },
        { s: 'autodeskmaya', m: 'Ma', n: 'Maya' },
        { s: 'houdini', m: 'Ho', n: 'Houdini' },
        { ix: 'thesvg-color/substance-3d-painter', m: 'Sb', n: 'Substance Painter' },
        { dv: 'fusion', m: 'F3', n: 'Fusion 360' },
    ] },
    { group: 'Developer', sub: 'Languages · Web · Engines · Data', items: [
        // languages
        { lg: 'python', m: 'Py', n: 'Python' },
        { lg: 'c-sharp', m: 'C#', n: 'C#' },
        { lg: 'java', m: 'Jv', n: 'Java' },
        { lg: 'c-plusplus', m: 'C+', n: 'C / C++' },
        { lg: 'javascript', m: 'Js', n: 'JavaScript' },
        // web
        { lg: 'html-5', m: 'Ht', n: 'HTML5' },
        { lg: 'css-3', m: 'Cs', n: 'CSS3' },
        { s: 'django', ic: '4FC99B', m: 'Dj', n: 'Django' },
        { lg: 'postgresql', m: 'Sq', n: 'SQL' },
        // engines / interactive
        { s: 'unity', ic: 'ECECE7', m: 'Un', n: 'Unity' },
        { s: 'unrealengine', ic: 'ECECE7', m: 'Ue', n: 'Unreal' },
        { lg: 'arduino', m: 'Ar', n: 'Arduino' },
        // tools / data
        { lg: 'git-icon', m: 'Gt', n: 'Git' },
        { lg: 'microsoft-power-bi', m: 'Bi', n: 'Power BI' },
        { lg: 'databricks-icon', m: 'Db', n: 'Databricks' },
        { lg: 'sap', m: 'Sp', n: 'SAP' },
    ] },
];

const EXPERIENCE = [
    { role: 'Innovation & Marketing Content Intern', org: 'CIBC', period: 'Jan–Apr 2027 · incoming' },
    { role: 'Systems Analyst Co-op', org: 'Marcan Pharma', period: '2026' },
    { role: 'Motion Graphics / UX Designer', org: 'CU Hacking', period: '2025–26' },
    { role: 'Multimedia Designer / Cinematographer', org: 'Sachin Rao', period: '2020–26' },
    { role: 'Video Editor', org: 'WhyDNA', period: '2024' },
    { role: 'AV Technician', org: 'Ottawa Tamil Sangam', period: '2019–21' },
];

const FACTS = [
    { k: 'Based in', v: 'Ottawa, ON · Canada' },
    { k: 'Availability', v: 'Summer 2027 · 4 / 8 / 12-month' },
    { k: 'Work model', v: 'On-site · Hybrid · Remote' },
    { k: 'Eligibility', v: 'US & Canadian citizen' },
];

const slugOf = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const hashSlug = () => { const m = /^#project=([\w-]+)$/.exec(typeof window === 'undefined' ? '' : window.location.hash); return m ? m[1] : null; };

const FILTERS = ['all', 'graphics', 'video', 'code', 'photos', 'hardware'];
const PAGE = 18;

const glow = (e) => { const el = e.currentTarget; el.classList.remove('glow'); void el.offsetWidth; el.classList.add('glow'); };

// One toolkit tile — official icon in its real brand color, with a graceful
// (brand-tinted) monogram fallback for tools with no free icon (Adobe, Power BI).
// Icons sit on a fixed dark chip. Source per tool: `lg` = Iconify full-colour
// logo, `dv` = Iconify devicon, `s` = Simple Icons (with optional `ic` colour
// for logos too dark on the chip). Falls back to a lettered monogram.
function ToolTile({ lg, dv, s, ix, ic, m, c, n }) {
    const url = iconUrl({ lg, dv, s, ix, ic });
    const [ok, setOk] = useState(!!url);
    return (
        <div className="tk__tile">
            <span className="tk__badge">
                {ok
                    ? <img src={url} alt="" loading="lazy" onError={() => setOk(false)} />
                    : <span className="tk__mono" style={c ? { color: c } : undefined}>{m}</span>}
            </span>
            <span className="tk__name">{n}</span>
        </div>
    );
}

// Lays tiles out in a grid and, when one is open, drops its expanded panel in right after the end
// of that tile's row, so nothing reflows oddly and the rest of the grid stays in order.
// A grid of tiles. Clicking one opens the project popup (rendered once, at the end of the page).
function GridWithPanel({ className, list, openKey, sec, tile }) {
    return <div className={className}>{list.map((p, i) => tile(p, i, `${sec}:${p.title}` === openKey))}</div>;
}

// Which tile a shared link (#project=slug) should open: its Selected Work frame, else its archive tile.
const keyForSlug = (slug, spotlight, gridFeat) => {
    if (!slug) return null;
    const hit = (list, sec) => { const p = list.find(x => slugOf(x.title) === slug); return p ? `${sec}:${p.title}` : null; };
    return hit(spotlight, 'spot') || hit(gridFeat, 'feat') || hit(projects.filter(p => p.image), 'arch');
};

export default function Home() {
    // Selected Work: the 7 pieces below are dealt into the 7 frames (1 big + stacked pair + grid of 4) in a new random order on every load.
    const picks = useMemo(() => dealSelected(), []);
    const spotlight = useMemo(() => picks.slice(0, 3), [picks]);
    const gridFeat = useMemo(() => picks.slice(3, 7), [picks]);
    const [open, setOpen] = useState(() => keyForSlug(hashSlug(), picks.slice(0, 3), picks.slice(3, 7)));   // "section:title" of the open project popup
    const pushedRef = useRef(false);                  // true when opening the popup added a history entry
    const [filter, setFilter] = useState('all');
    const [shown, setShown] = useState(PAGE);
    const [menu, setMenu] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [resOpen, setResOpen] = useState(false);     // résumé drawer under the nav
    const [workshop, setWorkshop] = useState(false);   // secret printer panel above the footer
    const [heroIdx, setHeroIdx] = useState(0);
    const [copied, setCopied] = useState(false);
    const [sent, setSent] = useState('idle');          // contact form: idle | sending | ok | error
    const [info, setInfo] = useState(false);           // hero info panel (full details, one click)
    const [intro, setIntro] = useState(() => {
        if (typeof window === 'undefined') return false;
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
        try { return !sessionStorage.getItem('vr-intro'); } catch { return true; }
    });

    useEffect(() => {
        const f = () => setScrolled(window.scrollY > 12);
        f(); window.addEventListener('scroll', f, { passive: true });
        return () => window.removeEventListener('scroll', f);
    }, []);

    // Logo intro — plays once per session, then dissolves into the site.
    useEffect(() => {
        if (!intro) return;
        document.body.style.overflow = 'hidden';
        try { sessionStorage.setItem('vr-intro', '1'); } catch { /* private mode */ }
        const t = setTimeout(() => { setIntro(false); document.body.style.overflow = ''; }, 2100);
        return () => { clearTimeout(t); document.body.style.overflow = ''; };
    }, [intro]);

    // Escape collapses whatever is expanded and hands focus back to the control that opened it.
    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== 'Escape') return;
            if (open) {
                const key = open;
                setOpen(null);
                setTimeout(() => document.querySelector(`[data-pkey="${CSS.escape(key)}"]`)?.focus(), 0);
            } else if (info) { setInfo(false); document.querySelector('.chero__i')?.focus(); }
            else if (resOpen) { setResOpen(false); document.querySelector('.res')?.focus(); }
            else if (workshop) setWorkshop(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, info, resOpen, workshop]);

    const withImg = useMemo(() => projects.filter(p => p.image), []);

    // The popup lives in the URL (#project=slug) so a project can be shared, and the browser Back button closes it.
    useEffect(() => {
        const cur = hashSlug();
        const title = open ? open.slice(open.indexOf(':') + 1) : null;
        const want = title ? slugOf(title) : null;
        if (want === cur) return;
        if (want) {
            const url = `#project=${want}`;
            if (cur) history.replaceState(null, '', url); else { history.pushState(null, '', url); pushedRef.current = true; }
        } else if (pushedRef.current) { pushedRef.current = false; history.back(); }
        else history.replaceState(null, '', window.location.pathname + window.location.search);
    }, [open]);
    useEffect(() => {
        const onPop = () => { pushedRef.current = false; setOpen(keyForSlug(hashSlug(), spotlight, gridFeat)); };
        window.addEventListener('popstate', onPop);
        return () => window.removeEventListener('popstate', onPop);
    }, [spotlight, gridFeat]);

    // Shuffle the reel once per page load, and never open on the clip the last load opened on,
    // so a refresh always starts with something different.
    const heroReel = useMemo(() => reelOrder(), []);
    // Remember which clip this load opened on (written after render, so dev double-invocation can't skew it).
    useEffect(() => { try { if (heroReel[0]) localStorage.setItem('vr-last-hero', heroReel[0].title); } catch { /* private mode */ } }, [heroReel]);
    const current = heroReel[heroIdx % (heroReel.length || 1)] || withImg[0];

    const counts = useMemo(() => {
        const c = { all: withImg.length };
        withImg.forEach(p => { const k = p.category?.toLowerCase(); if (k) c[k] = (c[k] || 0) + 1; });
        return c;
    }, [withImg]);

    const archiveList = useMemo(
        () => (filter === 'all' ? withImg : withImg.filter(p => p.category?.toLowerCase() === filter)),
        [filter, withImg]
    );
    const archiveShown = archiveList.slice(0, shown);
    const pick = (f) => { setFilter(f); setShown(PAGE); setOpen(null); };


    // Send the contact form in place (Formspree JSON API) instead of navigating away to Formspree's page.
    // pause the hero reel once it's scrolled out of view (battery / GPU)
    useEffect(() => {
        const el = document.querySelector('.chero');
        if (!el || typeof IntersectionObserver === 'undefined') return;
        const io = new IntersectionObserver(([en]) => {
            const v = el.querySelector('video');
            if (!v) return;
            if (en.isIntersecting) { if (!REDUCE_MOTION) v.play().catch(() => {}); } else v.pause();
        });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    const copyMail = () => {
        navigator.clipboard?.writeText('vinitrao@gmail.com').then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }).catch(() => {});
    };

    const sendForm = async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        setSent('sending');
        try {
            const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
            if (r.ok) { form.reset(); setSent('ok'); } else setSent('error');
        } catch { setSent('error'); }
    };
    const toggle = (key) => setOpen(o => (o === key ? null : key));
    // The popup steps through the list its tile belongs to: Selected Work (all 7 frames, in order) or the archive.
    const navItems = useMemo(() => {
        if (!open) return [];
        if (open.startsWith('arch:')) return archiveList.map(p => ({ key: `arch:${p.title}`, p }));
        return [...spotlight.map(p => ({ key: `spot:${p.title}`, p })), ...gridFeat.map(p => ({ key: `feat:${p.title}`, p }))];
    }, [open, archiveList, spotlight, gridFeat]);
    const navIdx = navItems.findIndex(n => n.key === open);
    const openProject = navIdx >= 0 ? navItems[navIdx].p : null;
    const step = (d) => { if (navItems.length > 1 && navIdx >= 0) setOpen(navItems[(navIdx + d + navItems.length) % navItems.length].key); };
    // Close the popup and hand focus back to the tile that opened it.
    const closeOpen = () => {
        const key = open;
        setOpen(null);
        if (key) setTimeout(() => document.querySelector(`[data-pkey="${CSS.escape(key)}"]`)?.focus({ preventScroll: true }), 0);
    };

    return (
        <>
            {/* logo intro */}
            {intro && (
                <div className="intro" aria-hidden="true">
                    <Logo className="intro__logo" />
                </div>
            )}

            {/* grain */}
            <svg className="grain" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <filter id="noise"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" /></filter>
                <rect width="100%" height="100%" filter="url(#noise)" />
            </svg>

            {/* nav */}
            <header className={`cnav ${scrolled ? 'is-scrolled' : ''} ${resOpen ? 'has-drawer' : ''}`}>
                <div className="wrap cnav__inner">
                    <a className="cnav__brand" href="#top" onClick={() => setMenu(false)} aria-label="Vinit Rao — top">
                        <Logo className="cnav__logo" />
                        <span className="cnav__id"><b>VINIT RAO</b><span className="mono">CG GENERALIST</span></span>
                    </a>
                    <nav className={`cnav__links ${menu ? 'is-open' : ''}`} aria-label="Primary">
                        {NAVLINKS.map(l => <a key={l.href} href={l.href} onClick={() => setMenu(false)}>{l.label}</a>)}
                        <button type="button" className="res" aria-expanded={resOpen} aria-controls="res-drawer"
                            onClick={() => { setResOpen(o => !o); setMenu(false); }}>Résumé</button>
                    </nav>
                    <button className={`cnav__burger ${menu ? 'is-open' : ''}`} onClick={() => setMenu(m => !m)} aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu}>
                        <span></span><span></span>
                    </button>
                </div>
                {/* résumé chooser — expands under the bar instead of a popup */}
                <div id="res-drawer" className={`drawer ${resOpen ? 'is-open' : ''}`}>
                    <div className="drawer__in" inert={!resOpen}>
                        <div className="wrap resdrawer">
                            <div className="resdrawer__row">
                            <div className="resdrawer__cards">
                                <a className="rescard" data-kind="creative" href="/Vinit_Rao_Creative_Resume.pdf" download onClick={(e) => { glow(e); setTimeout(() => setResOpen(false), 450); }}>
                                    <span className="rescard__fx" aria-hidden="true"></span>
                                    <span className="rescard__k mono">Download · PDF</span>
                                    <span className="rescard__t">Creative résumé</span>
                                    <span className="rescard__s mono">Motion · 3D · film</span>
                                </a>
                                <a className="rescard" data-kind="dev" href="/Vinit_Rao_Developer_Resume.pdf" download onClick={(e) => { glow(e); setTimeout(() => setResOpen(false), 450); }}>
                                    <span className="rescard__fx" aria-hidden="true"></span>
                                    <span className="rescard__k mono">Download · PDF</span>
                                    <span className="rescard__t">Developer résumé</span>
                                    <span className="rescard__s mono">Full-stack · systems</span>
                                </a>
                            </div>
                            <aside className="resdrawer__side" aria-label="Contact and availability">
                                <p className="resdrawer__status mono"><span className="dot"></span> Starting at CIBC · Jan 2027</p>
                                <p className="resdrawer__avail mono">Open to Summer 2027 co-op</p>
                                <div className="resdrawer__mail">
                                    <a href="mailto:vinitrao@gmail.com">vinitrao@gmail.com</a>
                                    <button type="button" className="ccontact__copy mono" onClick={copyMail} aria-live="polite">{copied ? 'Copied ✓' : 'Copy'}</button>
                                </div>
                                <p className="resdrawer__links mono">
                                    <a href="https://linkedin.com/in/vinitrao1/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
                                    <a href="https://github.com/vinit-rao" target="_blank" rel="noopener noreferrer">GitHub</a>
                                    <span>Ottawa, ON · US &amp; CA citizen</span>
                                </p>
                            </aside>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* hero — cycling reel */}
            <header className="chero" id="top">
                <div className="chero__media">
                    {current?.video
                        ? <video
                            key={current.video}
                            src={abs(current.video)}
                            poster={abs(current.image)}
                            muted playsInline autoPlay={!REDUCE_MOTION} preload="auto"
                            loop={heroReel.length <= 1}
                            onTimeUpdate={(e) => { if (heroReel.length > 1 && e.currentTarget.currentTime >= HERO_MAX_S) setHeroIdx(i => (i + 1) % heroReel.length); }}
                            onEnded={() => setHeroIdx(i => (i + 1) % heroReel.length)} />
                        : current?.image ? <img key={current.image} src={abs(current.image)} alt="" /> : null}
                    <div className="chero__tint" aria-hidden="true"></div>
                    <div className="chero__halftone" aria-hidden="true"></div>
                    <div className="chero__grade" aria-hidden="true"></div>
                    <div className="chero__vig" aria-hidden="true"></div>
                </div>
                <div className="wrap chero__id">
                    <p className="mono chero__eyebrow">Ottawa, ON · Portfolio 2026</p>
                    <h1 className="display chero__name">VINIT&nbsp;RAO</h1>
                    <p className="chero__role">CG Generalist <span>—</span> Motion, 3D &amp; VFX, and the code behind it.</p>
                    <div className="chero__meta mono">
                        <span className="live"><span className="dot"></span> Open to Summer 2027 co-op</span>
                        <span>US &amp; Canadian citizen</span>
                    </div>
                    <div className="chero__cta">
                        <a href="#contact" className="btn btn-accent">Contact me <i className="fas fa-arrow-right"></i></a>
                        <a href="#work" className="btn">See the work</a>
                        <a href="#experience" className="btn">My experience</a>
                    </div>
                </div>

                {/* "i" — the project name sits beside it; one click grows the full details upward. No popup. */}
                {current && (
                    <div className={`chero__info ${info ? 'is-open' : ''}`}>
                        <div className="chero__panel" id="hero-info" role="region" aria-label={`About ${current.title}`} inert={!info}>
                            <div className="chero__panelin">
                                <p className="mono chero__pk">Reel · {current.category}</p>
                                <h2 className="chero__pt">{current.title}</h2>
                                <div className="chero__full"><ProjectInfo p={current} /></div>
                            </div>
                        </div>
                        <div className="chero__irow">
                            <span className="chero__iname mono" key={current.title}>{current.title}</span>
                            <button type="button" className="chero__i" onClick={() => setInfo(i => !i)}
                                aria-expanded={info} aria-controls="hero-info" aria-label={info ? 'Hide project info' : `Info about ${current.title}`}>
                                {info ? <i className="fas fa-xmark"></i> : <span>i</span>}
                            </button>
                        </div>
                    </div>
                )}

                {heroReel.length > 1 && (
                    <div className="chero__dots" aria-hidden="true">
                        {heroReel.slice(0, 10).map((p, i) => (
                            <button key={p.title + i} type="button" className={`chero__dot ${i === heroIdx % 10 ? 'on' : ''}`} onClick={() => setHeroIdx(i)} tabIndex={-1} aria-label={p.title} />
                        ))}
                    </div>
                )}
            </header>

            <main id="main">
                {/* selected work */}
                <section id="work" className="wrap sec">
                    <div className="sechead">
                        <h2 className="display">Selected work</h2>
                        <a className="sechead__link mono" href="#archive">All projects — {withImg.length} pieces →</a>
                    </div>

                    <GridWithPanel className="spot" sec="spot" list={spotlight} openKey={open}
                        tile={(p, i, on) => (
                            <button key={p.title} type="button" className={`spotcard ${i === 0 ? 'spotcard--tall' : 'spotcard--wide'} ${on ? 'is-open' : ''}`} data-cat={p.category} data-pkey={`spot:${p.title}`}
                                aria-haspopup="dialog" onClick={() => toggle(`spot:${p.title}`)}>
                                <div className="spotcard__media">
                                    {p.video
                                        ? <LazyVideo src={abs(p.video)} poster={abs(p.image)} />
                                        : <img src={abs(p.image)} alt={p.title} loading="lazy" />}
                                    <span className="spotcard__num display">{String(i + 1).padStart(2, '0')}</span>
                                </div>
                                <div className="spotcard__body">
                                    <div>
                                        {p.category && <span className="cat-label mono">{p.category}</span>}
                                        <h3 className="display">{p.title}</h3>
                                        <p className="spotcard__desc">{p.description}</p>
                                    </div>
                                    <span className="spotcard__watch mono">View ▸</span>
                                </div>
                            </button>
                        )} />

                    <GridWithPanel className="cgrid" sec="feat" list={gridFeat} openKey={open}
                        tile={(p, i, on) => (
                            <button key={p.title + i} type="button" className={`ccard ${on ? 'is-open' : ''}`} data-cat={p.category} data-pkey={`feat:${p.title}`}
                                aria-haspopup="dialog" onClick={() => toggle(`feat:${p.title}`)}>
                                <div className="ccard__media">
                                    <img src={abs(p.image)} alt={p.title} loading="lazy" />
                                </div>
                                <div className="ccard__foot">
                                    <div className="ccard__ttl">
                                        {p.category && <span className="cat-label mono">{p.category}</span>}
                                        <h3>{p.title}</h3>
                                    </div>
                                    <span className="ccard__disc mono">{String(i + 4).padStart(2, '0')}</span>
                                </div>
                            </button>
                        )} />
                </section>

                {/* toolkit */}
                <section id="toolkit" className="wrap sec">
                    <div className="sechead"><h2 className="display">Skills &amp; tools</h2></div>
                    <div className="tk__cols">
                        {TOOLKIT.map(col => (
                            <div className="tk__col" key={col.group}>
                                <div className="tk__colhd">
                                    <h3>{col.group}</h3>
                                    <span className="mono">{col.sub}</span>
                                </div>
                                <div className="tk__grid">
                                    {col.items.map(it => <ToolTile key={it.n} {...it} />)}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* full archive */}
                <section id="archive" className="wrap sec">
                    <div className="sechead"><h2 className="display">Projects</h2><span className="sechead__link mono" style={{ pointerEvents: 'none' }}>{withImg.length} pieces · 2019–26</span></div>
                    <div className="arch__filters">
                        {FILTERS.map(f => (
                            <button key={f} type="button" className={`chip mono ${filter === f ? 'on' : ''}`} data-cat={f === 'all' ? undefined : f} onClick={() => pick(f)} aria-pressed={filter === f}>
                                {f === 'all' ? 'All' : f} <span className="chip__n">{counts[f] || 0}</span>
                            </button>
                        ))}
                    </div>
                    <GridWithPanel className="arch__grid" sec="arch" list={archiveShown} openKey={open}
                        tile={(p, i, on) => (
                            <button key={p.title + i} type="button" className={`athumb ${on ? 'is-open' : ''}`} data-cat={p.category} data-pkey={`arch:${p.title}`}
                                aria-haspopup="dialog" onClick={() => toggle(`arch:${p.title}`)} aria-label={`${p.title} — open`}>
                                <img src={abs(p.image)} alt="" loading="lazy" />
                                <span className="athumb__t mono">{p.title}<span className="athumb__c">{p.category}</span></span>
                            </button>
                        )} />
                    {archiveShown.length < archiveList.length && (
                        <div className="arch__more">
                            <button type="button" className="btn" onClick={() => setShown(s => s + PAGE)}>
                                Load more — {archiveList.length - archiveShown.length} to go ↓
                            </button>
                        </div>
                    )}
                </section>

                {/* about */}
                <section id="about" className="wrap sec cabout">
                    <div className="cabout__top">
                        <div className="cabout__intro">
                            <p className="cabout__stmt">Third-year Interactive Multimedia &amp; Design student at Carleton, working across <span className="hl">motion, 3D, code and hardware.</span></p>
                            <ul className="cabout__facts">
                                {FACTS.map(f => (
                                    <li key={f.k}><span className="mono cabout__fk">{f.k}</span><span className="cabout__fv">{f.v}</span></li>
                                ))}
                            </ul>
                        </div>
                        <figure className="cabout__portrait">
                            <div className="cabout__imgwrap"><img src="/images/vinit.jpg" alt="Vinit Rao" loading="lazy" /></div>
                            <figcaption className="mono">Vinit Rao · Ottawa, ON</figcaption>
                        </figure>
                    </div>
                    <h3 className="cabout__exph mono" id="experience">Experience</h3>
                    <ul className="cabout__exp">
                        {EXPERIENCE.map(e => (
                            <li key={e.role + e.org}>
                                <span className="cabout__role">{e.role}</span>
                                <span className="cabout__org mono">{e.org}</span>
                                <span className="cabout__yr mono">{e.period}</span>
                            </li>
                        ))}
                    </ul>
                    <p className="cabout__edu mono">Carleton University × Algonquin College — B.IT, Interactive Multimedia &amp; Design · 2024–2029 · GPA 3.7/4.0</p>
                </section>

                {/* contact */}
                <section id="contact" className="wrap sec ccontact">
                    <div className="ccontact__grid">
                        <div className="ccontact__info">
                            <h2 className="display ccontact__big">Contact Me</h2>
                            <div className="ccontact__mailrow">
                        <a className="ccontact__mail" href="mailto:vinitrao@gmail.com">vinitrao@gmail.com</a>
                        <button type="button" className="ccontact__copy mono" onClick={copyMail} aria-live="polite">{copied ? 'Copied ✓' : 'Copy'}</button>
                    </div>
                            <p className="ccontact__muted">I reply within a day or two. Based in Ottawa, US &amp; Canadian citizen, and open to working anywhere in North America.</p>
                            <div className="rescards">
                                <a className="rescard" data-res data-kind="creative" href="/Vinit_Rao_Creative_Resume.pdf" download onClick={glow}>
                                    <span className="rescard__t">Creative résumé</span>
                                    <span className="rescard__s mono">Motion · 3D · film · PDF</span>
                                </a>
                                <a className="rescard" data-res data-kind="dev" href="/Vinit_Rao_Developer_Resume.pdf" download onClick={glow}>
                                    <span className="rescard__t">Developer résumé</span>
                                    <span className="rescard__s mono">Full-stack · systems · PDF</span>
                                </a>
                            </div>
                        </div>
                        <form className="ccontact__form" action="https://formspree.io/f/mojnppzg" method="POST" onSubmit={sendForm}>
                            <input type="text" name="name" placeholder="Your name" aria-label="Your name" className="field" required />
                            <input type="email" name="email" placeholder="Your email" aria-label="Your email" className="field" required />
                            <textarea name="message" placeholder="Message" aria-label="Your message" className="field ccontact__msg" rows="4" required></textarea>
                            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className="ccontact__trap" />
                            <button type="submit" className="btn btn-accent" disabled={sent === 'sending'}>
                                {sent === 'sending' ? 'Sending…' : 'Send'}
                            </button>
                            <p className={`ccontact__status mono ${sent}`} role="status" aria-live="polite">
                                {sent === 'ok' && 'Thanks — message sent. I reply within a day or two.'}
                                {sent === 'error' && <>Couldn’t send that. Email me directly: <a href="mailto:vinitrao@gmail.com">vinitrao@gmail.com</a></>}
                            </p>
                        </form>
                    </div>
                </section>

                {/* secret workshop — live 3D printer, expands above the footer */}
                <div className={`drawer ${workshop ? 'is-open' : ''}`}>
                    <div className="drawer__in" inert={!workshop}>
                        <section className="wrap workshop" aria-label="Live 3D printer">
                            <div className="workshop__head">
                                <p className="mono mono-accent">Workshop · live 3D printer</p>
                                <button className="respop__x" onClick={() => setWorkshop(false)} aria-label="Close the workshop">×</button>
                            </div>
                            {workshop && <PrinterPanel />}
                        </section>
                    </div>
                </div>

                <footer className="wrap cfoot">
                    <span className="mono cfoot__id">
                        2026 Vinit Rao
                        <button className="cfoot__star" onClick={() => setWorkshop(w => !w)} aria-expanded={workshop} aria-label="Secret — the live workshop" title="✦">✦</button>
                    </span>
                    <div className="cfoot__soc mono">
                        <a href="https://github.com/vinit-rao" target="_blank" rel="noopener noreferrer">GitHub</a>
                        <a href="https://linkedin.com/in/vinitrao1/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
                        <a href="https://youtube.com/@OfficialVinitRao" target="_blank" rel="noopener noreferrer">YouTube</a>
                        <a href="https://instagram.com/instavinitgram" target="_blank" rel="noopener noreferrer">Instagram</a>
                    </div>
                    <span className="mono">Ottawa, ON · CG Generalist</span>
                </footer>
            </main>
            {openProject && <ProjectExpand project={openProject} onClose={closeOpen} onPrev={() => step(-1)} onNext={() => step(1)} index={navIdx} total={navItems.length} />}
        </>
    );
}
