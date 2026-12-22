"""Genera assets/caballito.svg (fondo de la portada) con las calles y ciclovías de OpenStreetMap.

Uso, desde ~/Documents:
  carriles-colectivos/.venv/bin/python -I cv-web/scripts/mapa_svg.py osm/data/processed cv-web/assets/caballito.svg
"""
import sys

import geopandas as gpd
from shapely.geometry import box

SRC, OUT = sys.argv[1:3]
LON, LAT, ANCHO, ALTO = -58.4385, -34.6105, 3600, 2800  # centro y tamaño en metros
CRS = 32721

c = gpd.GeoSeries(gpd.points_from_xy([LON], [LAT]), crs=4326).to_crs(CRS)[0]
zona = box(c.x - ANCHO / 2, c.y - ALTO / 2, c.x + ANCHO / 2, c.y + ALTO / 2)
bbox = tuple(gpd.GeoSeries([zona], crs=CRS).to_crs(4326).total_bounds)


def path(archivo, filtro=None):
    d = gpd.read_file(f"{SRC}/{archivo}.gpkg", bbox=bbox)
    if filtro:
        d = d[filtro(d)]
    g = d.to_crs(CRS).geometry.clip(zona).simplify(3).explode()
    out = []
    for l in g[g.geom_type == "LineString"]:
        p = [(round((x - zona.bounds[0]) / 2), round((zona.bounds[3] - y) / 2)) for x, y in l.coords]
        out.append("M" + "L".join(f"{x} {y}" for x, y in p))
    print(archivo, len(out))
    return "".join(out)


av = path("cuadras", lambda d: d.clase == "avenida")
calles = path("cuadras", lambda d: d.clase != "avenida")
bici = path("cycleways_raw")
open(OUT, "w").write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ANCHO//2} {ALTO//2}" fill="none" '
    'stroke-linecap="round" stroke-linejoin="round">'
    f'<path stroke="#39424e" stroke-width="2.5" d="{calles}"/>'
    f'<path stroke="#5b6878" stroke-width="7" d="{av}"/>'
    f'<path stroke="#ffc62e" stroke-width="6" d="{bici}"/></svg>\n')
