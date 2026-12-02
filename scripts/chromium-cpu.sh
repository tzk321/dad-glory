#!/bin/sh
exec /usr/bin/chromium --no-sandbox --disable-dev-shm-usage --disable-gpu --disable-gpu-rasterization --disable-lcd-text --renderer-process-limit=3 "$@"
