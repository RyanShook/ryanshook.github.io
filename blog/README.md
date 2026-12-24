# Ryan Shook's Blog

A modern, professional blog built with Jekyll, Chirpy theme, and Sveltia CMS. Hosted on Cloudflare Workers with a clean content management interface.

**🌐 Live Blog**: [ryanshook.org/blog](https://ryanshook.org/blog)

## Tech Stack

- **Static Site Generator**: Jekyll with Chirpy theme
- **Hosting**: Cloudflare Workers static assets
- **Content Management**: Sveltia CMS (modern successor to Netlify CMS)
- **Authentication**: Cloudflare Workers (free tier)
- **Build Process**: Cloudflare Workers Builds
- **Cost**: $0/month

## Features

- 🎨 **Modern Design**: Clean, professional Chirpy theme with dark/light mode
- 📱 **Mobile Editing**: Write and edit posts from any device
- 🔍 **Built-in Search**: Full-text search across all posts
- 📊 **Analytics Ready**: SEO optimized with structured data
- ⚡ **Fast Performance**: Static site generation for lightning speed
- 🔒 **Secure**: Git-based workflow with OAuth authentication
- 🎯 **Developer Friendly**: Syntax highlighting, ToC generation, PWA support

## Quick Start

### For Content Creators
1. Visit the admin interface at `/admin` on the blog
2. Login with GitHub
3. Create and edit posts through the web interface
4. Posts automatically save and publish

### For Developers
```bash
# Clone and setup
git clone https://github.com/RyanShook/ryanshook.org.git
cd ryanshook.org/blog
bundle install

# Local development
bundle exec jekyll serve
# Visit http://localhost:4000/blog
```

## Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Sveltia CMS   │───▶│ Cloudflare Worker │───▶│ GitHub OAuth    │
│   (Web Editor)  │    │   (Auth Handler)  │    │ (Authentication)│
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│ GitHub Repo     │───▶│ Cloudflare Build │───▶│ Cloudflare      │
│ (Blog Content)  │    │   (Jekyll Build) │    │   (Live Blog)   │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## Content Management

### Writing Workflow
1. **Access CMS**: Visit `/admin` on the blog
2. **Authenticate**: One-click GitHub OAuth login
3. **Create/Edit**: Rich text editor with Markdown support
4. **Media Upload**: Upload images through the media library
5. **Publish**: Changes automatically commit to repository
6. **Deploy**: Cloudflare rebuilds the site (2-3 minutes)

### Post Format
Posts use Jekyll front matter with Chirpy theme fields:

```yaml
---
title: Your Post Title
date: 2025-08-11 12:00:00 -0600
categories: [technology, blogging]
tags: [jekyll, tutorial]
author: ryan
---

Your post content in Markdown...
```

**Image alt text rule:** Alt text exists only as the `alt` attribute in the markup, for accessibility and SEO. It is never rendered as visible text or a caption under a photo. If a caption is wanted, write it as separate text in the post body.

## File Structure

```
├── _config.yml          # Jekyll + Chirpy configuration
├── _layouts/            # Custom layout overrides
├── _posts/              # Blog posts (Markdown files)
├── _tabs/               # Navigation pages (About, Categories, etc.)
├── admin/               # Sveltia CMS configuration
├── assets/              # Images, CSS, and other assets
└── index.html           # Blog home page
```

## Customizations

- **Custom Footer**: Social media icons (X/Twitter, Facebook, LinkedIn, Instagram)
- **Clean Branding**: Removed theme attribution for professional appearance
- **Custom Avatar**: Personal photo integration
- **Responsive Design**: Mobile-optimized spacing and layout
- **Performance Optimized**: Custom CSS and build process

## Development

### Prerequisites
- Ruby 3.0+
- Jekyll 4.3+
- Bundler

### Setup
```bash
# Install dependencies
bundle install

# Serve locally
bundle exec jekyll serve --livereload

# Build for production
JEKYLL_ENV=production bundle exec jekyll build
```

### Deployment
This folder is part of the `ryanshook.org` repository. A push to its `master` branch builds and publishes the root site and the blog together. Cloudflare does this. See "Publishing" in the README at the top of the repository.

## Authentication Setup

The blog uses Cloudflare Workers for CMS authentication:

1. **GitHub OAuth App**: Handles user authentication
2. **Cloudflare Worker**: Processes OAuth flow securely
3. **Sveltia CMS**: Connects to GitHub via authenticated API

See the [setup blog post](https://ryanshook.org/blog/posts/how-i-built-a-free-blog-with-jekyll-github-pages-and-sveltia-cms/) for detailed implementation.

## Contributing

This is a personal blog, but feel free to:
- Report issues
- Suggest improvements
- Use as a template for your own blog

## Troubleshooting

### Common Issues

**Images not displaying:**
- Ensure images are uploaded through the CMS media library
- Check that image paths don't have double `/blog/` prefixes
- Verify images are committed to the repository
- Wait 2-3 minutes for Cloudflare to rebuild the site

**CMS changes not saving:**
- Check browser console for authentication errors
- Verify GitHub OAuth token has proper permissions
- Try logging out and back into the CMS

**Site not updating after commits:**
- Check the check "Workers Builds: ryanshook-org" on the commit for build failures
- Verify you're viewing the correct URL (ryanshook.org/blog)
- Clear browser cache or try incognito mode
- Allow 2-3 minutes for deployment to complete

## License

Content: All rights reserved  
Code: MIT License

## Resources

- **Jekyll**: [jekyllrb.com](https://jekyllrb.com)
- **Chirpy Theme**: [github.com/cotes2020/jekyll-theme-chirpy](https://github.com/cotes2020/jekyll-theme-chirpy)
- **Sveltia CMS**: [github.com/sveltia/sveltia-cms](https://github.com/sveltia/sveltia-cms)
- **Cloudflare Workers static assets**: [developers.cloudflare.com](https://developers.cloudflare.com/workers/static-assets/)
