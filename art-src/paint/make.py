#!/usr/bin/env python3
"""Draws every picture of Magic Paint. python3 art-src/paint/make.py [parts...]"""
import sys, stamps
ALL = {'stamps': stamps.make}
try:
    import desk; ALL.update(desk.ALL)
except ImportError: pass
for k, f in ALL.items():
    if len(sys.argv) < 2 or k in sys.argv[1:]: f()
