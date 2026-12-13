import hashlib,json,subprocess,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent
def read(name):return json.loads((ROOT/name).read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
for name,h in read('FREEZE.json').items():assert sha(ROOT/name)==h,name
subprocess.run([sys.executable,'acquire.py'],cwd=ROOT,check=True)
for run in ['first','fresh']:subprocess.run([sys.executable,'check.py','results/'+run],cwd=ROOT,check=True)
for name,h in read('results/reproduction-proof.json').items():
 for run in ['first','fresh']:assert sha(ROOT/'results'/run/name)==h
web=read('website/data.json');rows=read('results/first/blocks.json');assert web['summary']==read('results/first/summary.json') and web['source']==read('INPUTS.json') and web['protocol_commit']=='2123751' and web['protocol_sha256']==sha(ROOT/'PROTOCOL.md') and web['reproduction']==read('results/reproduction-proof.json')
selected=sorted(rows,key=lambda r:(-r['range'],r['block']))[:16]
nonempty=[r for r in rows if r['rows']][:4]
for r in nonempty:
 if r not in selected:selected.append(r)
assert len(web['selected'])==len(selected)==16
docs=[];group=[]
for line in (ROOT/'sources/gold-test-tuples.txt').read_text().splitlines(keepends=True):
 if line.isspace():docs.append(group);group=[]
 else:group.append(line.strip().split('|'))
if group:docs.append(group)
for expected,actual in zip(selected,web['selected']):
 assert actual==dict(expected,tuples=docs[expected['block']-1])
 if actual['asymmetry']:
  a,b=actual['asymmetry'];assert actual['match_rows'][a][b]=='1' and actual['match_rows'][b][a]=='0','Pair illustration assumes this source-bound direction'
assert web['blocks']==[{k:r[k] for k in ['block','rows','min_count','max_count','range','asymmetry','nontransitive']} for r in rows]
assert web['orders']==['Original','Reverse','Tuple A to Z','Tuple Z to A']+[f'Shuffle {i+1}' for i in range(8)]
manifest=read('publication-manifest.json')['files'];assert set(manifest)=={str(p.relative_to(ROOT/'website')) for p in (ROOT/'website').rglob('*') if p.is_file()}
for name,h in manifest.items():assert sha(ROOT/'website'/name)==h,name
subprocess.run(['node','--check','website/app.mjs'],cwd=ROOT,check=True)
print('All729block summaries,16source excerpts,192saved order projections,repeat bytes andruntimehashes passed.')
