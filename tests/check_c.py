"""Run in the project directory with Python 3, Node and GCC on PATH."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from tempfile import TemporaryDirectory
from subprocess import check_output,run
import json,os
root=Path(__file__).resolve().parents[1]
items=json.loads(check_output(['node','-e',"""eval(require('fs').readFileSync('data/c.js','utf8')+';console.log(JSON.stringify(templates))')"""],cwd=root))
def verify(item):
    name=item['id']
    with TemporaryDirectory() as directory:
        path=Path(directory)
        src=path/(name+'.c')
        dst=path/(name+'.exe')
        src.write_text(item['code'],encoding='utf8')
        core=path/(name+'_core.c')
        core.write_text(item['core'],encoding='utf8')
        run(['gcc','-std=c11','-Wall','-Wextra','-Werror','-pedantic','-fsyntax-only',str(core)],check=True)
        run(['gcc','-Wall','-Wextra','-Werror','-pedantic','-std=c11','-O2',str(src),'-o',str(dst)],check=True)
        assert check_output([str(dst)],cwd=path,timeout=10).strip()==b'OK',name
        print('PASS',name)
with ThreadPoolExecutor(max_workers=4) as executor:
    list(executor.map(verify,items))
print('Total:',len(items))
