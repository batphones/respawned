#!/bin/sh
# Dev-server wrapper: ensures the local Node install is on PATH.
export PATH="$HOME/.local/node/bin:$PATH"
exec npm run dev
