[build]
  publish = "public"
  functions = "netlify/functions"
  command = "npm run build"

[build.environment]
  NODE_VERSION = "22"

[functions]
  node_bundler = "esbuild"

[[redirects]]
  from = "/api/posts"
  to = "/.netlify/functions/posts"
  status = 200

[[redirects]]
  from = "/api/publish"
  to = "/.netlify/functions/publish"
  status = 200

[[redirects]]
  from = "/api/import-week"
  to = "/.netlify/functions/import-week"
  status = 200

[[redirects]]
  from = "/api/image/:slug"
  to = "/.netlify/functions/image?slug=:slug"
  status = 200

[[redirects]]
  from = "/art/:slug"
  to = "/.netlify/functions/article?slug=:slug"
  status = 200

[[redirects]]
  from = "/sitemap.xml"
  to = "/.netlify/functions/sitemap"
  status = 200

[[redirects]]
  from = "/feed.xml"
  to = "/.netlify/functions/feed"
  status = 200
