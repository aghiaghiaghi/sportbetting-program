# Vardakos Attorneys — Website

A black-and-white, single-page website for **Vardakos Attorneys at Law**. It is a static site with no build step and no dependencies.

## Run it
Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080   # then visit http://localhost:8080
```

To deploy, upload `index.html`, `styles.css` and `script.js` to any static host (GitHub Pages, Netlify, Vercel, cPanel).

## Features
- Preloader with a drawn monogram, a curtain reveal, and a film-grain overlay
- Hero with animated line-art scales of justice, parallax and staggered headline reveal
- Outlined marquee of practice areas
- Animated statistics counters
- Practice-area cards with a spotlight that inverts black/white on hover
- Five-step "Approach" section with a sticky heading and Greek-column art
- Team cards, auto-rotating testimonials, and a contact form with validation
- Custom cursor, magnetic buttons, scroll progress bar, and a mobile menu
- Responsive down to 360px, and honors `prefers-reduced-motion`

## Before going live: replace placeholder content
- **Statistics** (25+ years, 1,200+ matters, 98%, 6 areas): `index.html`, the `.stats` block
- **Team names and roles**: `index.html`, the `#counsel` section (swap the monogram tiles for portraits if desired)
- **Testimonials**: these are illustrative; use real, approved client quotes only
- **Address, phone, email, hours**: `index.html`, the `#contact` section
- **Contact form**: front-end only. Connect it to a service (Formspree, Netlify Forms, or your own backend) in `script.js`
- **Privacy / Legal Notice / Cookies** links in the footer
- Confirm that the attorney-advertising disclaimers meet your bar association's rules
