"""Preview server that stands in for the League Client.

Serves the harness page and the built plugin, and answers /lol-game-data/assets/*
by fetching the same files from CommunityDragon (cached on disk), so the plugin
runs against real skin data and art. Account endpoints are mocked in the page.
"""
import http.server
import os
import pathlib
import socketserver
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = pathlib.Path("/home/claude/cache/cdragon")
LOCAL_JSON = pathlib.Path("/home/claude/data")
FE_MH = "https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-match-history/global/default/"
CDRAGON = "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/"
TYPES = {".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html", ".json": "application/json", ".jpg": "image/jpeg",
         ".png": "image/png", ".webm": "video/webm", ".css": "text/css"}


class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send_bytes(self, body, ctype, status=200):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "max-age=3600")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/" or path.startswith("/mock/") or path.startswith("/dist/") or path.startswith("/node_modules/"):
            rel = "mock/index.html" if path == "/" else path.lstrip("/")
            f = ROOT / rel
            if f.is_file():
                return self.send_bytes(f.read_bytes(), TYPES.get(f.suffix, "application/octet-stream"))
            return self.send_bytes(b"not found", "text/plain", 404)
        if path.startswith("/fe/lol-match-history/"):
            # The client serves its plugins' own assets under /fe/<plugin>/.
            rel = path[len("/fe/lol-match-history/"):]
            cached = CACHE.parent / "fe-match-history" / rel
            if not cached.is_file():
                try:
                    req = urllib.request.Request(FE_MH + rel, headers={"User-Agent": "curl/8.5.0"})
                    with urllib.request.urlopen(req, timeout=30) as r:
                        data = r.read()
                    cached.parent.mkdir(parents=True, exist_ok=True)
                    cached.write_bytes(data)
                except Exception as e:
                    sys.stderr.write(f"miss fe {rel}: {e}\n")
                    return self.send_bytes(b"", "text/plain", 404)
            return self.send_bytes(cached.read_bytes(), TYPES.get(cached.suffix, "application/octet-stream"))
        if path.startswith("/lol-game-data/assets/"):
            rel = path[len("/lol-game-data/assets/"):].lower()
            if rel.startswith("v1/") and (LOCAL_JSON / rel[3:]).is_file():
                return self.send_bytes((LOCAL_JSON / rel[3:]).read_bytes(), "application/json")
            cached = CACHE / rel
            if not cached.is_file():
                try:
                    req = urllib.request.Request(CDRAGON + rel, headers={"User-Agent": "curl/8.5.0"})
                    with urllib.request.urlopen(req, timeout=30) as r:
                        data = r.read()
                    cached.parent.mkdir(parents=True, exist_ok=True)
                    cached.write_bytes(data)
                except Exception as e:  # missing asset: behave like the client, 404
                    sys.stderr.write(f"miss {rel}: {e}\n")
                    return self.send_bytes(b"", "text/plain", 404)
            return self.send_bytes(cached.read_bytes(), TYPES.get(cached.suffix, "application/octet-stream"))
        return self.send_bytes(b"not found", "text/plain", 404)


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8787
    Server(("127.0.0.1", port), Handler).serve_forever()
