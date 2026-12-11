# Dust & Frame

A responsive, Western-inspired portfolio for a cinematic video editing and
post-production studio.

## Run locally

No build tools or package installation are required.

1. Keep `index.html`, `styles.css`, `script.js`, and `favicon.svg` together.
2. Open `index.html` in a browser.
3. For the most reliable local experience, serve the folder with a local server:

   npx serve .

   Or, with Python:

   python -m http.server 8000

Then visit `http://localhost:8000`.

## Features

- Responsive desktop, tablet, and mobile layouts
- Animated loading screen and hero typography
- Scroll-triggered reveals and animated statistics
- Subtle hero parallax and film-grain texture
- Filterable portfolio projects
- Accessible native video dialog
- Service accordion
- Automatic and manually controlled testimonial carousel
- Active-section navigation
- Mobile full-screen navigation
- Custom play cursor and magnetic desktop buttons
- Live Marfa/Central Time studio clock
- Reduced-motion support
- Semantic HTML, keyboard navigation, focus states, and a skip link

## Before publishing

### Replace portfolio media

The project images are loaded from Unsplash, and the sample videos are publicly
hosted demonstration clips. Replace every `data-video` URL in `index.html` with
your own MP4/WebM showreel or hosted project video.

Recommended video format:

- MP4
- H.264 video
- AAC audio
- 1920 × 1080 or smaller for web delivery

For large films, consider Vimeo or YouTube embeds instead of self-hosting.

### Replace project images

You can continue using remote image URLs or create an `assets/images` folder
and use paths such as:

    assets/images/where-the-west-begins.webp

WebP or AVIF images are recommended. Keep the descriptive `alt` attributes
accurate for each replacement image.

### Connect the contact form

The demonstration form validates the fields and opens the visitor's email
application using a `mailto:` URL. It does not send or store data on a server.

For production, connect the submit handler in `script.js` to your own endpoint,
Formspree, Netlify Forms, Basin, or another form provider. Replace the sample
email address in both `index.html` and `script.js`.

### Other content to update

- Studio name, location, statistics, and pricing
- Testimonials and client names
- Footer social links
- Showreel duration
- SEO description and page title
- Open Graph/social-sharing metadata if desired

## Notes

All JavaScript is dependency-free. Google Fonts are optional; system fallback
fonts are included. An internet connection is needed for the demonstration
fonts, images, and videos.
