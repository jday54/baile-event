#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const PAST_EVENTS_DIR = path.join(__dirname, '..', 'past_events');
const IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

function getImageFiles(dir) {
  const files = fs.readdirSync(dir);
  return files
    .filter((f) => IMAGE_EXT.includes(path.extname(f).toLowerCase()))
    .sort();
}

function extractImages(event, eventDir) {
  const imagesField = event.images;
  if (Array.isArray(imagesField) && imagesField.length > 0) {
    return imagesField.map(function (item) {
      return typeof item === 'string' ? item : (item && item.image);
    }).filter(Boolean);
  }
  return getImageFiles(eventDir);
}

function build() {
  const indexPath = path.join(PAST_EVENTS_DIR, 'index.json');

  const entries = fs.readdirSync(PAST_EVENTS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);

  const manifest = entries
    .map((slug) => {
      const eventDir = path.join(PAST_EVENTS_DIR, slug);
      const eventPath = path.join(eventDir, 'event.json');

      if (!fs.existsSync(eventPath)) {
        console.warn('Missing event.json for', slug);
        return null;
      }

      const event = JSON.parse(fs.readFileSync(eventPath, 'utf8'));
      const images = extractImages(event, eventDir);

      return {
        slug,
        ...event,
        images,
      };
    })
    .filter(Boolean)
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
    .map(({ order, ...rest }) => rest);

  fs.writeFileSync(indexPath, JSON.stringify(manifest, null, 2));
  console.log('Built past_events/index.json with', manifest.length, 'events');
}

build();
