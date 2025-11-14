#!/bin/bash
# Wrapper script to run dev server with NODE_ENV=production
# This skips the Statsig-dependent Replit plugins that cause black screen when blocked
export NODE_ENV=production
tsx server/index.ts
