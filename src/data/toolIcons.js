// Icon specs for tools. A spec uses one of: lg = Iconify full-colour logo, dv = Iconify devicon,
// ix = Iconify path, s = Simple Icons slug (with optional ic colour for logos too dark on the dark chip).
// Icons are self-hosted in /public/icons (downloaded once from Iconify / Simple Icons) so the site never
// depends on a third-party CDN at runtime.
const base = import.meta.env.BASE_URL;
export const iconUrl = ({ lg, dv, s, ix, ic } = {}) => {
    const file = ix ? ix.replace('/', '_')
        : lg ? `logos_${lg}`
        : dv ? `devicon_${dv}`
        : s ? `si_${s}${ic ? '_' + ic : ''}`
        : null;
    return file ? `${base}icons/${file}.svg` : null;
};

// Project tags that name an app get its icon in the project popup (tags like "Personal" or "School" get none).
const TAG_ICONS = {
    'after effects': { lg: 'adobe-after-effects' },
    'premiere pro': { lg: 'adobe-premiere' },
    'lightroom': { lg: 'adobe-lightroom' },
    'blender': { lg: 'blender' },
    'maya': { s: 'autodeskmaya' },
    'arnold': { s: 'autodeskmaya' },
    'autocad': { s: 'autocad' },
    'substance painter': { ix: 'thesvg-color/substance-3d-painter' },
    'python': { lg: 'python' },
    'c++': { lg: 'c-plusplus' },
    'c#': { lg: 'c-sharp' },
    'java': { lg: 'java' },
    'netbeans': { lg: 'netbeans' },
    'arduino': { lg: 'arduino' },
    'processing': { dv: 'processing' },
    'processing 4': { dv: 'processing' },
    'unity': { s: 'unity', ic: 'ECECE7' },
    'godot': { lg: 'godot-icon' },
    'django': { s: 'django', ic: '4FC99B' },
};

export const tagIconUrl = (tag) => { const spec = TAG_ICONS[tag.toLowerCase()]; return spec ? iconUrl(spec) : null; };
