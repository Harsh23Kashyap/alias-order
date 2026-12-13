"""Independent graph/formula checker; imports no collector or metric functions."""
import ast,hashlib,json,random,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent
spec=json.loads((ROOT/'INPUTS.json').read_text())
for name,s in spec['files'].items():assert hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==s['sha256']
source=(ROOT/'sources/non_rg_metrics.py').read_text();catalog=ast.literal_eval(source.split('full_names =',1)[1].split('\ncities,',1)[0].strip());assert len(catalog)==30
alias_set=set()
for full in catalog:
 words=full.split();cut=1 if len(words)==2 or words[0]=='Portland' else 2
 alias_set.update((' '.join(words[:cut]),' '.join(words[cut:])))
def match(left,right):
 if left[1:]!=right[1:]:return False
 a,b=left[0],right[0]
 if a in alias_set:return a==b or bool({t for t in catalog if a in t}&{t for t in catalog if b in t})
 return a.find(b)!=-1 or b.find(a)!=-1
# Line-boundary parser deliberately retains source placeholders, including empty blocks.
raw=(ROOT/'sources/gold-test-tuples.txt').read_text();docs=[[]]
for line in raw.splitlines(keepends=True):
 if line.isspace():docs.append([])
 else:docs[-1].append(tuple(line.strip().split('|')))
if not docs[-1]:docs.pop()
assert len(docs)==729 and sum(not d for d in docs)==8 and sum(map(len,docs))==13121
if len(sys.argv)==1:
 print('Source hashes,30teamaliases,729blocks/8empty and13121rows preflight passed.');raise SystemExit(0)
folder=Path(sys.argv[1]);rows=json.loads((folder/'blocks.json').read_text());summary=json.loads((folder/'summary.json').read_text());assert len(rows)==len(docs)
unstable=asymmetric=nontransitive=0
for bi,(tuples,row) in enumerate(zip(docs,rows)):
 n=len(tuples);assert row['block']==bi+1 and row['rows']==n
 assert row['tuple_sha256']==hashlib.sha256(json.dumps(tuples,separators=(',',':')).encode()).hexdigest()
 graph=[{j for j,right in enumerate(tuples) if match(left,right)} for left in tuples]
 assert row['match_rows']==[''.join('1' if j in neighbors else '0' for j in range(n)) for neighbors in graph]
 original=list(range(n));sorted_ids=sorted(original,key=lambda k:(tuples[k],k));orders=[original,original[::-1],sorted_ids,sorted_ids[::-1]]
 for sh in range(8):
  order=list(range(n));rng=random.Random(91000+100*bi+sh);rng.shuffle(order);orders.append(order)
 assert len(row['orders'])==12;counts=[]
 for planned,saved in zip(orders,row['orders']):
  assert saved['order']==planned and sorted(planned)==original
  seen=set();kept=[]
  for node in planned:
   if not (graph[node]&seen):kept.append(node)
   seen.add(node) # Include discarded vertices, matching the native preceding-row semantics.
  assert saved['retained']==kept and saved['count']==len(kept)
  assert saved['exact_count']==len(set(tuples))
  counts.append(len(kept))
 assert row['min_count']==min(counts) and row['max_count']==max(counts) and row['range']==max(counts)-min(counts)
 asym=any((j in graph[i])!=(i in graph[j]) for i in range(n) for j in range(n))
 trans=any((set().union(*(graph[j] for j in graph[i])) if graph[i] else set())-graph[i] for i in range(n))
 assert asym==(row['asymmetry'] is not None) and trans==(row['nontransitive'] is not None)
 if asym:
  i,j=row['asymmetry'];assert (j in graph[i])!=(i in graph[j])
 if trans:
  i,j,k=row['nontransitive'];assert j in graph[i] and k in graph[j] and k not in graph[i]
 unstable+=max(counts)>min(counts);asymmetric+=asym;nontransitive+=trans
segment=source[source.index('full_names ='):source.index('\ndef get_triples')]
assert summary=={'blocks':729,'nonempty':721,'empty':8,'tuple_rows':13121,'orders_per_block':12,'native_evaluations':8748,'count_unstable_blocks':unstable,'asymmetric_blocks':asymmetric,'nontransitive_blocks':nontransitive,'native_function_segment_sha256':hashlib.sha256(segment.encode()).hexdigest()}
print('Independent every-pair graph,8748registered native-order outputs,all retained row IDs,witnesses andsummary passed.')
