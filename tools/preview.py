"""Local production preview, including the generated static host security headers."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "apps/web/out"


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, headers, **kwargs):
        self.security_headers = headers
        super().__init__(*args, **kwargs)

    def end_headers(self):
        for name, value in self.security_headers.items():
            self.send_header(name, value)
        super().end_headers()

    def log_message(self, format, *args):
        if args and str(args[1] if len(args) > 1 else "") not in ("200", "304"):
            super().log_message(format, *args)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", type=Path, default=ROOT)
    parser.add_argument("--port", type=int, default=4177)
    args = parser.parse_args()
    headers = {}
    for line in (args.directory / "_headers").read_text().splitlines():
        if line.startswith("  "):
            key, value = line.strip().split(":", 1)
            headers[key] = value.strip()
    print(f"QUASARITY preview: http://127.0.0.1:{args.port}", flush=True)
    ThreadingHTTPServer(
        ("127.0.0.1", args.port),
        partial(Handler, directory=str(args.directory), headers=headers),
    ).serve_forever()
