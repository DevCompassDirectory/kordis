# Serves the proef on http://localhost:4180 without caching, so a changed stylesheet shows at once.
# Started from .claude/launch.json (kordis-proef). Not part of the app.
import functools, http.server, pathlib

class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass

handler = functools.partial(NoCache, directory=str(pathlib.Path(__file__).parent))
http.server.ThreadingHTTPServer(("127.0.0.1", 4180), handler).serve_forever()
