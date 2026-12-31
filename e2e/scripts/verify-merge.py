import json,subprocess,os,shutil,sys
repo='/workspace/repo4'
tree=json.load(open(os.path.join(repo,'e2e/hooks.json')))
trows=tree if isinstance(tree,list) else tree['rows']
tby={r.get('code') or r.get('id'):r for r in trows}
def empty(v): return v is None or v=='' or v==[] or v=={}
patches=[('/downloads/0007-g1-o-rows-hooks-626e185-d1804a25.patch','626e185'),
 ('/downloads/g1-astar-626e185-33c40414.patch','626e185'),
 ('/downloads/s-g1-facts-3ea24212.patch','626e185'),
 ('/downloads/patch-g2-626e185-34b22aa6.patch','626e185'),
 ('/downloads/g4-tranche2-deea3363.patch',None),
 ('/downloads/patch-g2-ce2e072-fe04d764.patch','ce2e072'),
 ('/downloads/g1-prose-ce2e072-693a6570.patch','ce2e072'),
 ('/downloads/s-g1-readbacks-a3c97960.patch','ce2e072'),
 ('/downloads/0008-g1-o-readbacks-ce2e072-310a5347.patch','ce2e072')]
work='/tmp/vm'; shutil.rmtree(work,ignore_errors=True); os.makedirs(os.path.join(work,'e2e'))
allmiss={}
for pf,base in patches:
    if base is None: continue
    b=subprocess.run(['git','-C',repo,'show',f'{base}:e2e/hooks.json'],capture_output=True,text=True)
    if b.returncode!=0: print('BASE MISSING',os.path.basename(pf),base); continue
    open(os.path.join(work,'e2e/hooks.json'),'w').write(b.stdout)
    r=subprocess.run(['patch','-p1','--force','--no-backup-if-mismatch','-i',pf],cwd=work,capture_output=True,text=True)
    rej = r.returncode!=0
    try: pj=json.load(open(os.path.join(work,'e2e/hooks.json')))
    except Exception as e: print('PARSE FAIL',os.path.basename(pf)); continue
    prows=pj if isinstance(pj,list) else pj['rows']
    miss=[]; extra=[]
    for pr in prows:
        k=pr.get('code') or pr.get('id'); t=tby.get(k)
        if t is None: continue
        for f,v in pr.items():
            if not empty(v) and empty(t.get(f)): miss.append((k,f))
        for f,v in t.items():
            if not empty(v) and empty(pr.get(f)): extra.append((k,f))
    print(os.path.basename(pf),'rej' if rej else 'clean','patch_rows',len(prows),'tree_missing',len(miss),'tree_extra',len(extra))
    for k,f in miss[:12]: print('   MISSING in tree',k,f)
    if extra: print('   EXTRA in tree (patch lacks):',extra[:6])
    allmiss[os.path.basename(pf)]=miss
print('TOTAL fields the tree lacks vs the patches:',sum(len(v) for v in allmiss.values()))
