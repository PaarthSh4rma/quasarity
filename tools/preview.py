"""Local production preview, including the generated static host security headers."""

import argparse
import gzip
import io
from functools import lru_cache, partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "apps/web/out"


@lru_cache(maxsize=32)
def compressed_file(path, modified):
    return gzip.compress(path.read_bytes(), compresslevel=6, mtime=0)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, headers, compress=False, **kwargs):
        self.security_headers = headers
        self.compress = compress
        super().__init__(*args, **kwargs)

    def send_head(self):
        accepted = self.headers.get("Accept-Encoding", "").split(",")
        supports_gzip = any(
            part.strip().split(";")[0] == "gzip"
            and "q=0" != part.partition(";")[2].strip()
            for part in accepted
        )
        if self.compress and supports_gzip:
            path = Path(self.translate_path(self.path))
            if path.is_dir() and self.path.split("?", 1)[0].endswith("/"):
                path /= "index.html"
            if path.is_file() and path.suffix in {
                ".html",
                ".js",
                ".css",
                ".svg",
                ".webmanifest",
                ".json",
                ".txt",
            }:
                body = compressed_file(path, path.stat().st_mtime_ns)
                self.send_response(200)
                self.send_header("Content-Type", self.guess_type(str(path)))
                self.send_header("Content-Encoding", "gzip")
                self.send_header("Vary", "Accept-Encoding")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                return io.BytesIO(body)
        return super().send_head()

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
    parser.add_argument(
        "--gzip",
        action="store_true",
        help="Serve gzip-compressed text for lab measurements",
    )
    args = parser.parse_args()
    headers = {}
    for line in (args.directory / "_headers").read_text().splitlines():
        if line.startswith("  "):
            key, value = line.strip().split(":", 1)
            headers[key] = value.strip()
    print(f"QUASARITY preview: http://127.0.0.1:{args.port}", flush=True)
    ThreadingHTTPServer(
        ("127.0.0.1", args.port),
        partial(
            Handler, directory=str(args.directory), headers=headers, compress=args.gzip
        ),
    ).serve_forever()
