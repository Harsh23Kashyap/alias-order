import hashlib,json
from pathlib import Path
ROOT=Path(__file__).resolve().parent
rows=json.loads((ROOT/'results/first/blocks.json').read_text());summary=json.loads((ROOT/'results/first/summary.json').read_text())
for name,h in json.loads((ROOT/'results/reproduction-proof.json').read_text()).items():
 for run in ['first','fresh']:assert hashlib.sha256((ROOT/'results'/run/name).read_bytes()).hexdigest()==h
raw=(ROOT/'sources/gold-test-tuples.txt').read_text();docs=[];current=[]
for line in raw.splitlines(keepends=True):
 if line.isspace():docs.append(current);current=[]
 else:current.append(line.strip().split('|'))
if current:docs.append(current)
chosen=sorted(rows,key=lambda r:(-r['range'],r['block']))[:16]
for r in rows:
 if r['rows'] and sum(bool(x['rows']) for x in rows[:r['block']])<=4 and r not in chosen:chosen.append(r)
selected=[dict(r,tuples=docs[r['block']-1]) for r in chosen]
meta=[{k:r[k] for k in ['block','rows','min_count','max_count','range','asymmetry','nontransitive']} for r in rows]
payload={'summary':summary,'selected':selected,'blocks':meta,'protocol_commit':'2123751','protocol_sha256':hashlib.sha256((ROOT/'PROTOCOL.md').read_bytes()).hexdigest(),'source':json.loads((ROOT/'INPUTS.json').read_text()),'orders':['Original','Reverse','Tuple A to Z','Tuple Z to A']+[f'Shuffle {i+1}' for i in range(8)],'reproduction':json.loads((ROOT/'results/reproduction-proof.json').read_text())}
(ROOT/'website').mkdir(exist_ok=True);(ROOT/'website/data.json').write_text(json.dumps(payload,separators=(',',':'))+'\n');print(len(selected),'registered source excerpts; all729aggregate rows projected')
