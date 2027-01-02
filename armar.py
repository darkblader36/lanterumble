"""Une src/ en index.html. Uso: python3 armar.py"""
from pathlib import Path
raiz = Path(__file__).parent
leer = lambda n: (raiz / "src" / n).read_text(encoding="utf-8")
codigo = "{\n" + "\n".join(leer(n) for n in ["mundo.js", "elenco.js", "mapa2.js", "bosque.js", "mapas3.js", "caras.js", "ropa.js", "ropa2.js", "motor.js", "minijuegos.js", "minijuegos2.js", "taller.js", "minijuegos3.js", "minijuegos4.js", "correr.js", "partida.js", "niveles.js", "perfil.js", "malla.js", "red.js", "prueba.js"]) + "\n}"
cdn = '<script src="https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js"></script>'
pagina = leer("pagina.html")
assert cdn in pagina
pagina = pagina.replace(cdn, '<script src="three.min.js"></script><script src="peerjs.min.js"></script>')
(raiz / "index.html").write_text(pagina.replace("/*CODIGO*/", codigo), encoding="utf-8")
