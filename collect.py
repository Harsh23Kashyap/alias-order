import hashlib,json,random,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent
for n,h in json.loads((ROOT/'FREEZE.json').read_text()).items():assert hashlib.sha256((ROOT/n).read_bytes()).hexdigest()==h,n
inputs=json.loads((ROOT/'INPUTS.json').read_text())
for n,s in inputs['files'].items():assert hashlib.sha256((ROOT/n).read_bytes()).hexdigest()==s['sha256'],n
source=(ROOT/'sources/non_rg_metrics.py').read_text();native_text=source[source.index('full_names ='):source.index('\ndef get_triples')];ns={'xrange':range};exec(compile(native_text,'pinned-author-functions','exec'),ns)
docs=[];current=[]
for line in (ROOT/'sources/gold-test-tuples.txt').read_text().splitlines(keepends=True):
 if line.isspace():docs.append(current);current=[]
 else:current.append(tuple(line.strip().split('|')))
if current:docs.append(current)
assert len(docs)==729 and sum(not d for d in docs)==8 and sum(map(len,docs))==13121
out=[]
for index,tuples in enumerate(docs):
 n=len(tuples);order=list(range(n));lex=sorted(order,key=lambda i:(tuples[i],i));orders=[order,order[::-1],lex,lex[::-1]]
 for j in range(8):
  perm=order.copy();random.Random(91000+100*index+j).shuffle(perm);orders.append(perm)
 graph=[[bool(ns['trip_match'](a,b)) for b in tuples] for a in tuples]
 results=[]
 for perm in orders:
  # Original function is the actual baseline; row IDs independently track retained provenance.
  native=ns['dedup_triples']([tuples[i] for i in perm]);kept=[i for k,i in enumerate(perm) if not any(graph[i][j] for j in perm[:k])]
  assert native==[tuples[i] for i in kept]
  exact=list(dict.fromkeys(tuples[i] for i in perm));results.append({'order':perm,'retained':kept,'count':len(native),'exact_count':len(exact)})
 asym=next(([i,j] for i in range(n) for j in range(n) if graph[i][j]!=graph[j][i]),None)
 witness=next(([i,j,k] for i in range(n) for j in range(n) if graph[i][j] for k in range(n) if graph[j][k] and not graph[i][k]),None)
 counts=[r['count'] for r in results]
 out.append({'block':index+1,'rows':n,'tuple_sha256':hashlib.sha256(json.dumps(tuples,separators=(',',':')).encode()).hexdigest(),'match_rows':[''.join('1' if v else '0' for v in row) for row in graph],'orders':results,'min_count':min(counts),'max_count':max(counts),'range':max(counts)-min(counts),'asymmetry':asym,'nontransitive':witness})
summary={'blocks':len(out),'nonempty':sum(bool(r['rows']) for r in out),'empty':sum(not r['rows'] for r in out),'tuple_rows':sum(r['rows'] for r in out),'orders_per_block':12,'native_evaluations':12*len(out),'count_unstable_blocks':sum(r['range']>0 for r in out),'asymmetric_blocks':sum(r['asymmetry'] is not None for r in out),'nontransitive_blocks':sum(r['nontransitive'] is not None for r in out),'native_function_segment_sha256':hashlib.sha256(native_text.encode()).hexdigest()}
folder=Path(sys.argv[1]);folder.mkdir(parents=True,exist_ok=False)
for name,value in [('blocks.json',out),('summary.json',summary)]: (folder/name).write_text(json.dumps(value,indent=2)+'\n')
print(json.dumps(summary,indent=2))
