"""Open the packaged game on a stable, local origin so its saves can resume."""

import argparse
import errno
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import Request, urlopen
import webbrowser


WEB = Path(__file__).resolve().parents[1] / "web"
HOST = "127.0.0.1"


class TheatreFiles(SimpleHTTPRequestHandler):
    def handle(self):
        try:
            super().handle()
        except (BrokenPipeError, ConnectionResetError):
            # Leaving a circle cancels streams for its off-screen scenery.
            return

    def end_headers(self):
        self.send_header("X-Ninth-Bell-Preview", "1")
        super().end_headers()

    def log_request(self, code="-", size="-"):
        if isinstance(code, int) and code >= 400:
            super().log_request(code, size)


def existing_preview(url):
    try:
        with urlopen(Request(url, method="HEAD"), timeout=1) as response:
            return response.headers.get("X-Ninth-Bell-Preview") == "1"
    except OSError:
        return False


def show(url, open_browser):
    print(f"Play The Ninth Bell at {url}", flush=True)
    if open_browser:
        webbrowser.open(url)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-open", action="store_true", help="print the address without opening a tab")
    args = parser.parse_args()
    files = partial(TheatreFiles, directory=str(WEB))
    for port in range(8000, 8010):
        url = f"http://{HOST}:{port}/playtest.html"
        try:
            server = ThreadingHTTPServer((HOST, port), files)
        except OSError as error:
            if error.errno != errno.EADDRINUSE:
                raise
            if existing_preview(url):
                show(url, not args.no_open)
                return
            continue
        with server:
            print("Keep this window open while playing. Press Control-C here to close the theatre.")
            show(url, not args.no_open)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                print("\nThe theatre has closed.")
        return
    raise SystemExit("Local ports 8000 through 8009 are busy. Run make serve PORT=8090 in the game folder.")


if __name__ == "__main__":
    main()
