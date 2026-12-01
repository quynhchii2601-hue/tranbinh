"""Build the standalone team quiz from its local source files."""
from pathlib import Path

project = Path(__file__).resolve().parents[1]
source = project / 'src'
css = '\n'.join((source / name).read_text(encoding='utf-8') for name in ['arena_styles.css', 'arena_layout.css'])
script = (project / 'data' / 'species-quiz.js').read_text(encoding='utf-8') + '\n' + '\n'.join((source / name).read_text(encoding='utf-8') for name in ['arena_questions.js', 'arena_logic.js'])
html = '''<!doctype html>
<html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#124c40">
<meta name="description" content="Đua cứu rừng — trò chơi quiz cho 3–5 đội, bản chơi thử trên một máy.">
<title>Đua cứu rừng | Mangrove Guardian</title><style>''' + css + '''</style></head>
<body><div id="arena"></div>
<noscript><p style="font:16px system-ui;padding:30px">Hãy bật JavaScript trong trình duyệt để chơi Đua cứu rừng.</p></noscript>
<script>''' + script + '''</script></body></html>
'''
target = project / 'dua-cuu-rung.html'
target.write_text(html, encoding='utf-8')
print(f'Created {target.name}: {target.stat().st_size:,} bytes')
