#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(process.cwd());
const SOURCE_PATH = join(ROOT, 'public/.well-known/assetlinks.json');
const DIST_PATH = join(ROOT, 'dist/.well-known/assetlinks.json');
const VERCEL_PATH = join(ROOT, 'vercel.json');
const EXPECTED_PACKAGE = 'com.pitesan.app';
const REQUIRED_RELATION = 'delegate_permission/common.handle_all_urls';
const FINGERPRINT_RE = /^([0-9A-Fa-f]{2}:){31}[0-9A-Fa-f]{2}$/;

function getArg(name, fallback) {
  const index = process.argv.indexOf(name);
  if (index !== -1 && process.argv[index + 1]) return process.argv[index + 1];
  const prefix = `${name}=`;
  const match = process.argv.find((arg) => arg.startsWith(prefix));
  return match ? match.slice(prefix.length) : fallback;
}

function fail(message) {
  console.error(`assetlinks check failed: ${message}`);
  process.exit(1);
}

function readJsonFile(path, label) {
  if (!existsSync(path)) fail(`${label} not found at ${path}`);
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    fail(`${label} is not valid JSON: ${error instanceof Error ? error.message : error}`);
  }
}

function findAndroidTarget(entries, label) {
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error(`${label} must be a non-empty JSON array`);
  }
  const entry = entries.find(
    (item) =>
      item &&
      Array.isArray(item.relation) &&
      item.target &&
      item.target.namespace === 'android_app' &&
      item.target.package_name === EXPECTED_PACKAGE
  );
  if (!entry) {
    throw new Error(`${label} is missing an android_app target for ${EXPECTED_PACKAGE}`);
  }
  if (!entry.relation.includes(REQUIRED_RELATION)) {
    throw new Error(`${label} is missing relation ${REQUIRED_RELATION}`);
  }
  const fingerprints = entry.target.sha256_cert_fingerprints;
  if (!Array.isArray(fingerprints) || fingerprints.length === 0) {
    throw new Error(`${label} is missing sha256_cert_fingerprints`);
  }
  fingerprints.forEach((fingerprint) => {
    if (typeof fingerprint !== 'string' || !FINGERPRINT_RE.test(fingerprint)) {
      throw new Error(`${label} contains an invalid SHA-256 fingerprint: ${String(fingerprint)}`);
    }
  });
  return entry;
}

function validateStaticTarget(entries, label) {
  try {
    return findAndroidTarget(entries, label);
  } catch (error) {
    fail(error instanceof Error ? error.message : String(error));
  }
}

const sourceEntries = readJsonFile(SOURCE_PATH, 'public/.well-known/assetlinks.json');
const sourceTarget = validateStaticTarget(sourceEntries, 'public/.well-known/assetlinks.json');

if (!existsSync(DIST_PATH)) {
  fail('dist/.well-known/assetlinks.json is missing — run the production build first');
}
const distEntries = readJsonFile(DIST_PATH, 'dist/.well-known/assetlinks.json');
validateStaticTarget(distEntries, 'dist/.well-known/assetlinks.json');
if (JSON.stringify(distEntries) !== JSON.stringify(sourceEntries)) {
  fail('dist/.well-known/assetlinks.json does not match public/.well-known/assetlinks.json');
}

const vercelConfig = readJsonFile(VERCEL_PATH, 'vercel.json');
const headerRule = (vercelConfig.headers ?? []).find(
  (rule) => rule?.source === '/.well-known/assetlinks.json' || rule?.source === '/.well-known/(.*)'
);
const contentTypeHeader = headerRule?.headers?.find(
  (header) => String(header?.key ?? '').toLowerCase() === 'content-type'
);
if (
  !contentTypeHeader ||
  !String(contentTypeHeader.value ?? '')
    .toLowerCase()
    .includes('application/json')
) {
  fail('vercel.json must serve /.well-known/assetlinks.json with Content-Type: application/json');
}

const rewrites = Array.isArray(vercelConfig.rewrites) ? vercelConfig.rewrites : [];
const blockingRewrite = rewrites.find(
  (rule) =>
    rule?.destination === '/index.html' &&
    !String(rule.source ?? '').includes('.well-known') &&
    (String(rule.source ?? '').includes('.*') ||
      String(rule.source ?? '').includes(':') ||
      String(rule.source ?? '').includes('('))
);
if (blockingRewrite) {
  fail(
    `vercel.json rewrite "${blockingRewrite.source}" can swallow /.well-known/assetlinks.json — exclude .well-known from the SPA fallback`
  );
}

const liveUrl = getArg('--url', process.env.ASSETLINKS_URL);
if (liveUrl) {
  const retries = Number.parseInt(getArg('--retries', '0'), 10);
  const delayMs = Number.parseInt(getArg('--delay-ms', '10000'), 10);
  const expectedFingerprints = sourceTarget.target.sha256_cert_fingerprints
    .map((fingerprint) => fingerprint.toUpperCase())
    .sort();

  let lastError = 'unknown error';
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(liveUrl, {
        headers: { 'cache-control': 'no-cache' },
        signal: AbortSignal.timeout(15000),
      });
      const body = await response.text();
      if (response.status !== 200) {
        throw new Error(`HTTP ${response.status}`);
      }
      const contentType = response.headers.get('content-type') ?? '';
      if (!contentType.toLowerCase().includes('application/json')) {
        throw new Error(`unexpected Content-Type "${contentType}" (expected application/json)`);
      }
      let liveEntries;
      try {
        liveEntries = JSON.parse(body);
      } catch {
        throw new Error('response body is not valid JSON');
      }
      const liveTarget = findAndroidTarget(liveEntries, liveUrl);
      const liveFingerprints = liveTarget.target.sha256_cert_fingerprints
        .map((fingerprint) => fingerprint.toUpperCase())
        .sort();
      if (JSON.stringify(liveFingerprints) !== JSON.stringify(expectedFingerprints)) {
        throw new Error(
          'live certificate fingerprints do not match the repository assetlinks.json'
        );
      }
      console.log(`assetlinks live check passed: ${liveUrl}`);
      process.exit(0);
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      if (attempt < retries) {
        console.log(
          `assetlinks live check attempt ${attempt + 1}/${retries + 1} failed (${lastError}); retrying in ${delayMs}ms`
        );
        await new Promise((resolveDelay) => setTimeout(resolveDelay, delayMs));
      }
    }
  }
  fail(`live check for ${liveUrl} failed after ${retries + 1} attempts: ${lastError}`);
}

console.log('assetlinks static checks passed');
