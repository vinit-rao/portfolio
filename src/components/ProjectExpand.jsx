import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { tagIconUrl } from '../data/toolIcons';
import './ProjectExpand.css';

const abs = (p) => (p ? (p.startsWith('/') || p.startsWith('http') ? p : `/${p}`) : null);
const ytId = (url = '') => {
    const m = url.match(/(?:v=|youtu\.be\/|\/shorts\/|\/embed\/)([\w-]{11})/);
    return m ? m[1] : null;
};

const actionLabel = (p) => {
    switch (p.linkType) {
        case 'youtube': return 'Watch on YouTube';
        case 'github': return 'Source code';
        case 'photo': return 'Full gallery';
        default: return 'View project';
    }
};

const tagsOf = (p) => (p.badges || []).flatMap(b => b.split('|')).map(b => b.trim()).filter(Boolean);

// Playable media for a project: local clip first (instant, no third party), then a YouTube
// embed, then a hand-built iframe, then the gallery / still. Mounted only while expanded, so
// collapsing it stops playback.
// 2x2 preview of the first four images; a button reveals the rest.
function Gallery({ p }) {
    const [all, setAll] = useState(false);
    const shown = all ? p.images : p.images.slice(0, 4);
    const extra = p.images.length - 4;
    return (
        <div className="pex__galwrap">
            <div className="pex__gallery">
                {shown.map((im, i) => <img key={im} src={abs(im)} alt={`${p.title} ${i + 1}`} loading="lazy" />)}
            </div>
            {extra > 0 && (
                <button type="button" className="pex__more" onClick={() => setAll((v) => !v)}>
                    {all ? 'Show fewer' : `Show all ${p.images.length} images`}
                </button>
            )}
        </div>
    );
}

export function ProjectMedia({ p, autoPlay = true, photos = false }) {
    if (photos && p.images?.length > 1) return <Gallery p={p} />;
    const yt = (p.linkType === 'youtube' || /youtu/.test(p.link || '')) ? ytId(p.link) : null;
    if (p.video) return (
        <div className="pex__video">
            <video src={abs(p.video)} controls muted playsInline autoPlay={autoPlay} preload="auto" poster={abs(p.image)} />
        </div>
    );
    if (yt) return (
        <div className="pex__video">
            <iframe src={`https://www.youtube.com/embed/${yt}?mute=1${autoPlay ? '&autoplay=1' : ''}`} title={p.title}
                allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        </div>
    );
    if (p.iframe) return (
        <div className="pex__video"><iframe src={p.iframe} title={p.title} allowFullScreen /></div>
    );
    if (p.images?.length > 1) return <Gallery p={p} />;
    return <img className="pex__img" src={abs(p.images?.[0] || p.image)} alt={p.title} />;
}

// True when the stage can show either a player (local clip / YouTube / iframe) or a photo gallery.
const hasPlayerAndPhotos = (p) => !!(p.images?.length > 1 && (p.video || p.iframe || (p.link && /youtu/.test(p.link))));

export function ProjectActions({ p, className = 'pex__actions', extra = null }) {
    const hasLink = p.link && p.link !== '#';
    if (!hasLink && !p.github && !extra) return null;
    return (
        <div className={className}>
            {extra}
            {hasLink && (
                <a href={p.link} target="_blank" rel="noopener noreferrer" className="btn btn-accent">
                    {actionLabel(p)} <i className="fas fa-arrow-up-right-from-square"></i>
                </a>
            )}
            {p.github && (
                <a href={p.github} target="_blank" rel="noopener noreferrer" className="btn">
                    Source code <i className="fab fa-github"></i>
                </a>
            )}
        </div>
    );
}

export function ProjectTags({ p }) {
    const tags = tagsOf(p);
    return tags.length ? <div className="pex__tags">{tags.map((b, i) => <Tag key={i} name={b} />)}</div> : null;
}

// A tag; when it names an app, the app's icon sits in front of it (hidden if the icon fails to load).
function Tag({ name }) {
    const url = tagIconUrl(name);
    const [ok, setOk] = useState(true);
    return (
        <span className={`pex__tag mono ${url && ok ? 'has-icon' : ''}`}>
            {url && ok && <img src={url} alt="" loading="lazy" onError={() => setOk(false)} />}
            {name}
        </span>
    );
}

// bare = description + write-up only (the popup shows tags and actions in their own fixed places).
export function ProjectInfo({ p, compact = false, bare = false }) {
    const sections = compact ? [] : (p.sections || []);
    return (
        <>
            <p className="pex__desc">{p.longDescription || p.description}</p>
            {sections.map((s, i) => (
                <div className="pex__section" key={i}>
                    <h4>{s.heading}</h4>
                    <p>{s.body}</p>
                </div>
            ))}
            {!bare && <ProjectTags p={p} />}
            {!bare && <ProjectActions p={p} />}
        </>
    );
}

// Project popup: a centred dialog over a dimmed backdrop. Every project gets the same fixed frame — a 16:9
// stage on the left, details on the right (stacked on phones) — so stepping through them never jumps around.
// Arrows (buttons, ← / → keys, or a swipe) go to the previous / next project; Esc, the X and a click on the
// backdrop close it, and focus is kept inside while open.
export default function ProjectExpand({ project: p, onClose, onPrev, onNext, index = 0, total = 1 }) {
    const ref = useRef(null);
    const touch = useRef(null);
    const [photosFor, setPhotosFor] = useState(null);   // title whose stage shows photos instead of the player (resets on its own when you step to another project)
    const photos = photosFor === p.title;
    const both = hasPlayerAndPhotos(p);
    const multi = total > 1;
    useEffect(() => {
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = prev; };
    }, []);
    useEffect(() => { ref.current?.focus({ preventScroll: true }); }, [p]);
    useEffect(() => {
        if (!multi) return undefined;
        const onKey = (e) => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            const t = e.target;
            if (t && (/^(VIDEO|INPUT|TEXTAREA|SELECT|IFRAME)$/.test(t.tagName) || t.isContentEditable)) return; // let players seek
            e.preventDefault();
            (e.key === 'ArrowLeft' ? onPrev : onNext)();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [multi, onPrev, onNext]);
    const trap = (e) => {
        if (e.key !== 'Tab') return;
        const f = [...ref.current.querySelectorAll('a[href],button:not([disabled]),iframe,video[controls]')].filter(x => x.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    const onTouchStart = (e) => { const t = e.touches[0]; touch.current = [t.clientX, t.clientY]; };
    const onTouchEnd = (e) => {
        if (!touch.current || !multi) return;
        const t = e.changedTouches[0], dx = t.clientX - touch.current[0], dy = t.clientY - touch.current[1];
        touch.current = null;
        if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8) (dx < 0 ? onNext : onPrev)();
    };
    const pad = (n) => String(n).padStart(2, '0');
    return createPortal(
        <div className="pmodal" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            {multi && (
                <button type="button" className="pmodal__arrow pmodal__arrow--prev" onClick={onPrev} aria-label="Previous project">
                    <i className="fas fa-chevron-left"></i>
                </button>
            )}
            <article className="pmodal__card" data-cat={p.category} ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={p.title}
                onKeyDown={trap} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
                <button type="button" className="pmodal__close" onClick={onClose} aria-label={`Close ${p.title}`}>
                    <i className="fas fa-xmark"></i>
                </button>
                <div className="pmodal__media" key={`m-${p.title}`}>
                    <div className="pmodal__stage"><ProjectMedia p={p} photos={both && photos} /></div>
                    <div className="pmodal__bar">
                        <ProjectActions p={p} className="pmodal__actions" extra={both && (
                            <button type="button" className="btn pmodal__toggle" onClick={() => setPhotosFor(photos ? null : p.title)}>
                                {photos ? <><i className="fas fa-play"></i> Watch</> : <><i className="fas fa-images"></i> Photos ({p.images.length})</>}
                            </button>
                        )} />
                    </div>
                </div>
                <div className="pmodal__side" key={`s-${p.title}`}>
                    <div className="pmodal__meta">
                        <span className="pex__cat mono">{p.category}</span>
                        {multi && <span className="pmodal__count mono" aria-live="polite">{pad(index + 1)} / {pad(total)}</span>}
                    </div>
                    <h3 className="pex__title">{p.title}</h3>
                    <ProjectTags p={p} />
                    <div className="pmodal__scroll"><ProjectInfo p={p} bare /></div>
                    {multi && <p className="pmodal__hint mono" aria-hidden="true">← → browse &nbsp;·&nbsp; esc close</p>}
                    {multi && (
                        <div className="pmodal__pager">
                            <button type="button" onClick={onPrev} aria-label="Previous project"><i className="fas fa-chevron-left"></i> Prev</button>
                            <button type="button" onClick={onNext} aria-label="Next project">Next <i className="fas fa-chevron-right"></i></button>
                        </div>
                    )}
                </div>
            </article>
            {multi && (
                <button type="button" className="pmodal__arrow pmodal__arrow--next" onClick={onNext} aria-label="Next project">
                    <i className="fas fa-chevron-right"></i>
                </button>
            )}
        </div>,
        document.body
    );
}
