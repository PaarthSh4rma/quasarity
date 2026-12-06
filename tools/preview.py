"""Local production preview, including the generated static host security headers."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]/'apps/web/out'
HEADERS={}
for line in (ROOT/'_headers').read_text().splitlines():
    if line.startswith('  '):
        key,value=line.strip().split(':',1)
        HEADERS[key]=value.strip()
class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        for key,value in HEADERS.items(): self.send_header(key,value)
        super().end_headers()
    def log_message(self,format,*args):
        if args and str(args[1] if len(args)>1 else '') not in ('200','304'):
            super().log_message(format,*args)
if __name__=='__main__':
    print('QUASARITY preview: http://127.0.0.1:4177',flush=True)
    ThreadingHTTPServer(('127.0.0.1',4177),partial(Handler,directory=str(ROOT))).serve_forever()
