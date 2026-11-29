EMENCI WEBSITE — new design (layout & animations modelled on the reference site, EMENCI colours + fonts)

PAGES (same URLs as the current emenci.in, so Google rankings carry over)
  index.html                      ->  https://emenci.in/
  about-us-website-design.html    ->  https://emenci.in/about-us-website-design
  services-online-presence.html   ->  https://emenci.in/services-online-presence
  contact-website-design.html     ->  https://emenci.in/contact-website-design
  404.html                        ->  "page not found" page

SEO kept exactly as on the live site: every page title, meta description, keywords,
canonical URL, Open Graph / Twitter tags, schema (JSON-LD) and H1 heading.
sitemap.xml and robots.txt are copied from the live site.

HOW TO PUT IT LIVE (Hostinger web hosting)
  1. Unzip emenci-website.zip.
  2. Upload EVERYTHING inside it (including the hidden .htaccess file) to public_html.
  3. The .htaccess file makes /about-us-website-design work without ".html",
     forces https://emenci.in, and redirects any .html address to the clean one.
  Note: a site made in the Hostinger *Website Builder* cannot take uploaded files —
  you need a Hostinger *Web Hosting* plan (public_html / File Manager) for this site.
  On Vercel or Netlify the clean URLs also work (vercel.json is included).

BRAND
  Fonts: Outfit (headings), Inter (body)
  Colours: teal #1A6C8B, blue #0D7BDB, logo blue #29ABE2, light cyan #C7F4FF, navy #181C23

CONTACT FORM
  "Send Message" opens the visitor's email app addressed to info@emenci.in (no server needed).

SEO UPGRADES (Nov 2026)
  - LocalBusiness (ProfessionalService) schema on every page: name, address, phone, email, services, LinkedIn
  - Breadcrumb schema on inner pages; FAQ section + FAQ schema on the Contact page
  - Contact page now has its own title (it used to duplicate the Home title)
  - All photos self-hosted as WebP (faster); hero image preloaded; icon font loads without blocking
  - Hero text shows instantly (better Largest Contentful Paint); robots + og:locale + image alt tags added
  - sitemap.xml lastmod updated
