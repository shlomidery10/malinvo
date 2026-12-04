"""Local preview server for site-he with caching off, so every refresh shows the latest files.

Usage: python scripts/serve.py   ->  http://localhost:8000/product.html
"""
import functools
import http.server
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "site-he"


class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    handler = functools.partial(NoCache, directory=str(SITE))
    print("serving site-he at http://localhost:8000/product.html")
    http.server.ThreadingHTTPServer(("", 8000), handler).serve_forever()
