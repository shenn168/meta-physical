# ✦ NDE/SDE Explorer — Edge Extension

A modern, open-source browser extension for searching, filtering,
annotating, and exporting Near-Death Experience (NDE) and Shared
Death Experience (SDE) data from public sources.

## Features

- **Structured Search & Filters**: Filter by type (NDE/SDE), source,
  Greyson scale score, and thematic tags
- **Similarity Matching**: TF-IDF + Jaccard-based engine to find
  experiences similar to any selected account
- **Annotations**: Add personal research notes and custom tags to
  any experience
- **Bookmarking & Collections**: Save experiences for later review
- **Multi-Format Export**: Export collections as CSV, JSON, or Markdown
- **Theme Explorer**: Browse experiences by thematic elements
  (light, tunnel, OBE, life review, etc.)
- **Daily Insight**: Rotating featured experience on the Explore tab
- **Light/Dark Mode**: Toggle with matched font contrast
- **Context Menu**: Right-click selected text to search the database
- **Side Panel**: Full-featured explorer in Edge's native side panel

## Data Sources

Currently ships with curated sample data. Ready for integration with:

- **NDERF** (Near-Death Experience Research Foundation)
- **IANDS** (International Association for Near-Death Studies)
- **Shared Crossing Project**
- **PubMed / NCBI** (API integration scaffolded)
- **Semantic Scholar** (API integration scaffolded)
- **UVA Division of Perceptual Studies**

## Installation (Developer Mode)

1. Clone this repository
2. Open Edge and navigate to `edge://extensions/`
3. Enable **Developer mode**
4. Click **Load unpacked** and select the project folder
5. The extension icon appears in your toolbar

## Tech Stack

- **Manifest V3** (Edge/Chromium)
- **Vanilla JS** — zero dependencies
- **CSS Custom Properties** — theme system
- **chrome.storage** — local persistence
- **chrome.sidePanel** — full explorer UI
- **TF-IDF + Cosine Similarity** — similarity engine

## Project Structure