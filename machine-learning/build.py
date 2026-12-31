from pathlib import Path
p = Path(__file__).resolve().parent
page=(p/'dashboard.html').read_text(encoding='utf8')
for tag,file in [('MODEL','model'),('STATS','metrics')]:
    page=page.replace('__'+tag+'__',(p/(file+'.json')).read_text(encoding='utf8').replace('<',r'\u003c'))
(p/'UIForge-ML.html').write_text(page,encoding='utf8')
