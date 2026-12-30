# hub/components

## Purpose
Minimal, high-performance UI sections for the Euaki Business Hub.

## Files
- `hub-header.tsx`: Unified persistent sticky header shared across `/`, `/app`, and `/cadastro` with brand mark on the left, flat `Página inicial` and `Hub` navigation on the right for `/app` and `/cadastro`, `Como funciona` and `Para organizadores` section links (hidden on small screens) plus a `Buscar minhas fotos` button to `/app` on `/`, scroll progress hairline on `/`, and scroll-activated compact search on `/app` (no signup CTA).
- `hub-hero.tsx`: Centered hero with headline, search bar, and quick suggestion chips.
- `hub-sidebar.tsx`: Desktop sticky sidebar and mobile horizontal category bar with live category counts, availability filter, and direct macro client suggestions.
- `client-showcase-grid.tsx`: Instant CSS-transitioned white brand cards presenting each macro client's real logo, category badge, name, and album availability count with zero-flash hover preconnect and tinted subdomain transitions.
- `hub-footer.tsx`: Unified footer shared across `/`, `/app`, and `/cadastro` with product summary, LGPD privacy notice, `Página inicial` and `Hub` navigation, `euakicontato@gmail.com` contact actions (`mailto:`, click-to-copy, and Gmail compose), copyright, and location. No organizer signup or panel links.
