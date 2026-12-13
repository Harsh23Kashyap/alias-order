"""Acquire pinned author inputs on demand, without bundling them in the release."""
import hashlib,json,urllib.request
from pathlib import Path
ROOT=Path(__file__).resolve().parent
for name,item in json.loads((ROOT/'INPUTS.json').read_text())['files'].items():
 target=ROOT/name
 if target.exists():
  assert hashlib.sha256(target.read_bytes()).hexdigest()==item['sha256'],name
  continue
 with urllib.request.urlopen(item['url'],timeout=30) as response:blob=response.read()
 assert hashlib.sha256(blob).hexdigest()==item['sha256'],name
 target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(blob)
print('Pinned author inputs acquired or verified; no substitute source used.')
