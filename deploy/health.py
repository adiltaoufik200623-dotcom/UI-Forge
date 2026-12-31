"""Read-only probes. Run on the VPS with APP_URL set to its HTTPS origin."""
import json
import os
from urllib.parse import urlsplit
from urllib.request import urlopen

def probe(url):
    with urlopen(url, timeout=8) as response:
        if response.status != 200 or response.geturl() != url:
            raise RuntimeError("Unexpected status or redirect")
        return json.load(response)

origin = os.environ["APP_URL"].rstrip("/")
parsed = urlsplit(origin)
if parsed.scheme != "https" and not (parsed.scheme == "http" and parsed.hostname == "127.0.0.1"):
    raise ValueError("HTTPS required")
if not isinstance(probe(origin + "/api/site"), dict):
    raise RuntimeError("Invalid site status")
if not probe("http://127.0.0.1:8765/health").get("ok"):
    raise RuntimeError("Classifier unavailable")
if probe("http://127.0.0.1:8766/health").get("dimensions") != 384:
    raise RuntimeError("Unexpected embedding dimensions")
print("Site, classifier and embedding services responding")
