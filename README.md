# Cyril Ace Netlify Site

This project keeps the published Canva website as the base and applies only these requested edits on Netlify:

1. Replaces `General Virtual Assistant` with `Admin VA`
2. Adds the Google Drive intro video in the video section
3. Adds the uploaded profile photo in the profile section

## Important note

This version works by fetching the live published Canva site and then applying only the requested patches. That keeps the rest of the website unchanged as much as possible.

## Deploy to Netlify

1. Upload this folder to a new Netlify site.
2. Make sure Functions are enabled for the deployment.
3. Open the deployed site.

## File to edit later if needed

- `public/site-patches.js`

If you actually meant `Admin VA` instead of `Admin VA`, change this line:

```js
const REPLACEMENT_TITLE = 'Admin VA';
```


This revision rewrites Canva asset URLs directly in the fetched HTML so the published page loads more reliably on Netlify.
