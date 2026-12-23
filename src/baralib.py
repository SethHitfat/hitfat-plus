#!/usr/bin/env python3
"""deploy/bara/library.ts from parts/baradata.js. Run after changing the tags,
then deploy the bara function again."""
import json,os,re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
src=open('parts/baradata.js',encoding='utf-8').read()
def arr(n): return json.loads(re.search(r'var '+n+r'=(\[\n.*?\n\]);',src,re.S).group(1))
slug=lambda s:re.sub(r'(^-|-$)','',re.sub(r'[^a-z0-9]+','-',s.lower()))
lv={'beginner':'b','intermediate':'i','advanced':'a'}
ex=['|'.join([slug(n)+'--'+slug(eq),ar,lv[l],'L' if im=='low' else 'H',av or '-']) for n,eq,ar,l,im,av,_,_g in arr('BARA_EX')]
pr=['|'.join(p) for p in arr('BARA_PROG')]
open('deploy/bara/library.ts','w',encoding='utf-8').write(
 '/* Made by src/baralib.py from src/parts/baradata.js. Do not edit by hand. */\n'
 '// id | areas | level b/i/a | impact L/H | avoid when\nexport const LIB = `'+'\n'.join(ex)+'`;\n'
 '// id | goal | level\nexport const PROGS = `'+'\n'.join(pr)+'`;\n')
print(len(ex),'movements,',len(pr),'programs')
