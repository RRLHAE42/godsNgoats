# Short digest of the pack file data (one god per block): python3 tools/packs/figma.py <pack.json> [god]
import json,sys
d=json.load(open(sys.argv[1]))
for k,m in d['gods'].items():
    if len(sys.argv)>2 and sys.argv[2].lower() not in k.lower(): continue
    v=m.get('v2') or {}
    if not v: print('==',k,'no v2'); continue
    lt={c:(x.get('id') if isinstance(x,dict) else x if isinstance(x,str) else x[0]) for c,x in v['key'].items()}
    mk={x['id']:x['n'] for x in m['markers']}
    print('==',k,'|',v['title'],'| place',v['place'],'| A',v['A'],'B',v['B'],'ring',v['ring'],'clock',[n for n in m['spec']['numbers']])
    print('  letters',{c:mk.get(i,i) for c,i in lt.items() if c not in '.#XIFSP@g'}); print('  goat',mk.get('g'),'| lead',m['spec']['lead'],'| know',m['spec']['know'])
    for s,items in m['spec']['secs']:
        if s in('The goal',): continue
        for t,w in items:
            if w=='ai' or s.startswith(('The trouble','Trouble')) or 'Kelly' in t: print('  -',t)
    for c in v['cycle']: print('  *',c['t'],':',c['d'], (c['s'].split("say:")[1][:90] if 'say:' in c['s'] else ''))
    print('  same:',v['sameNote'][:200]); print('  names',[l['name'] for l in v['levels']])
