// Minimal local lucide-like implementation for this app
// Replaces <i data-lucide="name"></i> with simple inline SVGs
(function(){
    const icons = {
        'plus':'<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
        'list':'<path d="M8 6h13M8 12h13M8 18h13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/> <path d="M3 6h.01M3 12h.01M3 18h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
        'repeat':'<path d="M21 15v4a2 2 0 0 1-2 2h-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/> <path d="M3 9v-4a2 2 0 0 1 2-2h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/> <path d="M21 3l-4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/> <path d="M3 21l4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
        'target':'<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" fill="none"/> <circle cx="12" cy="12" r="6" stroke="currentColor" stroke-width="2" fill="none"/> <circle cx="12" cy="12" r="2" fill="currentColor"/>',
        'bar-chart-2':'<path d="M3 3v18M12 7v14M21 11v10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
        'bank':'<path d="M3 10h18M12 3l9 7H3l9-7z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/> <path d="M10 14v4M14 14v4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
        'lightbulb':'<path d="M9 18h6M10 22h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/> <path d="M12 2a7 7 0 0 0-4 12v1a3 3 0 0 0 3 3h2a3 3 0 0 0 3-3v-1a7 7 0 0 0-4-12z" stroke="currentColor" stroke-width="2" fill="none"/>',
        'download':'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/> <path d="M7 10l5 5 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/> <path d="M12 15V3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
        'settings':'<circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" fill="none"/> <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06A2 2 0 0 1 2.34 17.9l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82L4.21 3.34A2 2 0 0 1 7 2.34l.06.06A1.65 1.65 0 0 0 8.88 2a1.65 1.65 0 0 0 1 1.51H10a2 2 0 0 1 4 0h.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06A2 2 0 0 1 19.66 6.1l-.06.06a1.65 1.65 0 0 0-.33 1.82 1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" stroke="currentColor" stroke-width="1" fill="none"/>',
        'moon':'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" stroke-width="2" fill="none"/>',
        'trash-2':'<polyline points="3 6 5 6 21 6" stroke="currentColor" stroke-width="2" fill="none"/> <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke="currentColor" stroke-width="2" fill="none"/> <path d="M10 11v6M14 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        'edit-2':'<path d="M11 4l9 9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/> <path d="M21 9L14 2 4 12v7h7L21 9z" stroke="currentColor" stroke-width="2" fill="none"/>',
        'tag':'<path d="M20 7L13 14l-7 7-3-3 7-7L20 7z" stroke="currentColor" stroke-width="2" fill="none"/> <circle cx="7" cy="7" r="1" fill="currentColor"/>',
        'credit-card':'<rect x="2" y="5" width="20" height="14" rx="2" ry="2" stroke="currentColor" stroke-width="2" fill="none"/> <line x1="2" y1="10" x2="22" y2="10" stroke="currentColor" stroke-width="2"/>',
        'calendar':'<rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" stroke-width="2" fill="none"/> <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" stroke-width="2"/> <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" stroke-width="2"/> <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" stroke-width="2"/>'
    };

    function createSVG(inner) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
        svg.setAttribute('viewBox','0 0 24 24');
        svg.setAttribute('fill','none');
        svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
        svg.setAttribute('aria-hidden','true');
        svg.innerHTML = inner;
        svg.style.width = '100%';
        svg.style.height = '100%';
        svg.style.display = 'block';
        return svg;
    }

    function createPlaceholder(name){
        const svg = createSVG('<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" fill="none"/>');
        return svg;
    }

    const lucide = {
        createIcons: function(){
            document.querySelectorAll('i[data-lucide]').forEach(el=>{
                if (el.dataset._lucideRendered) return;
                const key = el.getAttribute('data-lucide');
                const inner = icons[key];
                const svg = inner ? createSVG(inner) : createPlaceholder(key);
                // clear children and append svg
                el.innerHTML = '';
                el.appendChild(svg);
                el.style.display = 'inline-flex';
                el.style.width = el.style.width || '18px';
                el.style.height = el.style.height || '18px';
                el.style.color = el.style.color || getComputedStyle(el).color || 'currentColor';
                el.dataset._lucideRendered = '1';
            });
        }
    };

    // expose as global similar to lucide
    window.lucide = lucide;
})();
