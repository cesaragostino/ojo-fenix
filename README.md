# Ojo Fénix

Sitio estático en español de Argentina. Presenta a Olga, las limpiezas energéticas y los encuentros de cuencos y gong. Las consultas se coordinan por WhatsApp. La página no recopila datos ni confirma turnos.

## Vista local

Desde la raíz del repositorio, ejecutá el siguiente comando y abrí [la página](http://127.0.0.1:4173).

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory web/dist
```

No hay dependencias de compilación. También podés abrir directamente [el HTML](web/dist/index.html).

## Publicar en GitHub Pages

El código está en `main`. GitHub Pages sirve la raíz de `gh-pages`, que contiene solo `web/dist`. Una vez confirmados los cambios en `main`, ejecutá estos comandos desde esa rama.

```sh
git push origin main
git subtree push --prefix=web/dist origin gh-pages
```

El archivo `web/dist/CNAME` conserva el dominio `ojofenix.com`. La ruta anterior `/reservar/` lleva a la sección de sesiones. Los originales y las capturas de revisión son locales.

## Mantenimiento

- El contenido, la navegación, el teléfono y las redes están en `web/dist/index.html`. Los detalles de cada servicio y sus enlaces específicos de WhatsApp están en `web/dist/sitio.js`.
- Los estilos adaptables están en `web/dist/estilos.css`. Las fuentes locales Cormorant Garamond y DM Sans incluyen sus licencias en `web/dist/fonts`.
- La ilustración fotográfica de portada se generó con IA para este diseño. Las demás fotos son copias WebP del material de Olga. El video y el audio de cuencos son un extracto de 21 segundos de la grabación de las 12.46.17. El audio de gong dura 26 segundos y proviene del video de las 12.44.59 (1). Las formas de onda en SVG reflejan la amplitud de cada grabación.
- La sección de encuentros usa fotos de las publicaciones de Instagram y una foto original al aire libre. La imagen del gong proviene de la captura de las 13.32.58. El comentario se tomó de la captura de las 13.33.18 y se ajustó la puntuación. La foto del encuentro solidario proviene de la publicación conjunta con la Escuela de Gong Terapia. Las fechas, aranceles y promociones históricas no se ofrecen como vigentes.
