#!/bin/sh
cd "$(dirname "$0")"
exec python3 hivemind.py --serve
