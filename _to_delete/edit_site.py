def sub(path, old, new):
    s = open(path, encoding="utf-8").read()
    assert s.count(old) == 1, (path, old, s.count(old))
    open(path, "w", encoding="utf-8").write(s.replace(old, new))
j = "src/site.js"
sub(j, '["Delivery", "Shipment to domestic and overseas buyers."]])),',
       '["Delivery", "Shipment to domestic and overseas buyers."]])) +\n    sec("Exports & imports film", tall("film/trade-film.mp4", "Connecting Karnataka to the world")),')
sub(j, 'sec("The catch", products(FISH, "fisheries")),',
       'sec("The catch", products(FISH, "fisheries")) +\n    sec("Fisheries film", tall("film/fisheries-film.mp4", "From ocean to opportunity")),')
sub(j, '["Supply", "Reliable supply for industry needs."]])),',
       '["Supply", "Reliable supply for industry needs."]])) +\n    sec("Gold & copper film", tall("film/metals-film.mp4", "Trusted sourcing, secure handling")),')
sub(j, 'document.title = name ? `${name} · Samruddhi Siri Infra` : "Samruddhi Siri Infra";',
       'document.title = name ? `${name} · Samruddhi Siri Infra` : "Samruddhi Siri Infra Private Limited";')
h = "index.html"
sub(h, "<title>Samruddhi Siri Infra</title>", "<title>Samruddhi Siri Infra Private Limited</title>")
sub(h, 'content="Samruddhi Siri Infra:', 'content="Samruddhi Siri Infra Private Limited:')
import re
s = open(h, encoding="utf-8").read()
s, n = re.subn(r'<link rel="icon" href="[^"]*">', '<link rel="icon" type="image/png" href="logo-mark.png">', s); assert n == 1
open(h, "w", encoding="utf-8").write(s)
sub(h, 'class="brand">Samruddhi Siri<small>INFRA</small></a>', 'class="brand"><img src="logo-mark.png" alt="" width="46" height="46"><span>Samruddhi Siri<small>INFRA PRIVATE LIMITED</small></span></a>')
sub(h, '</span> Samruddhi Siri Infra · Building', '</span> Samruddhi Siri Infra Private Limited · Building')
c = "src/site.css"
sub(c, '.brand{font:600 1.5rem/.9 var(--display)}', '.brand{font:600 1.5rem/.9 var(--display);display:flex;align-items:center;gap:10px}\n.brand img{width:46px;height:46px;flex:none}')
sub(c, '.brand small{display:block;font:700 .5em var(--body);letter-spacing:.55em;', '.brand small{display:block;font:700 .4em var(--body);letter-spacing:.2em;')
# show the title frame of each new film before it is played
sub(j, 'const tall = (src, title) => ', 'const tall = (src, title, at = 1) => ')
sub(j, 'src="${src}#t=1"', 'src="${src}#t=${at}"')
for t in ['"Connecting Karnataka to the world"', '"From ocean to opportunity"', '"Trusted sourcing, secure handling"']:
    sub(j, t + ")", t + ", 4)")
