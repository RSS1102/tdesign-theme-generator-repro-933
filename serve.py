#!/usr/bin/env python3
"""Serve the comparison and two isolated localStorage origins using Python stdlib."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--port', type=int, default=19830, help='Use this port and the next two ports')
args = parser.parse_args()
root = Path(__file__).resolve().parent
servers = []
try:
    for port in range(args.port, args.port + 3):
        server = ThreadingHTTPServer(('127.0.0.1', port), partial(SimpleHTTPRequestHandler, directory=str(root)))
        servers.append(server)
    for server in servers[1:]:
        threading.Thread(target=server.serve_forever, daemon=True).start()
    print(f'Open http://127.0.0.1:{args.port}/?mode=light', flush=True)
    servers[0].serve_forever()
except KeyboardInterrupt:
    pass
finally:
    for server in servers:
        server.server_close()
