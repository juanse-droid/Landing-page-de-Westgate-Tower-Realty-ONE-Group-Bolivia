# Videos publicitarios (fuente editable)

Dos videos verticales 9:16 (1080×1920, 30 fps) hechos con un motor en Canvas 2D (HTML) que se filma cuadro por cuadro con Playwright + Chrome y se codifica con ffmpeg. Reglas de marca y guiones: doc del Proyecto `marketing/videos-estilo-y-receta.md`.

| Video | Motor | Render | Audio | Mezcla | Voz | Final |
|---|---|---|---|---|---|---|
| Westgate Tower (Güembe), 34,3 s | `wg.html` | `rwg.py` | `wgaudio.py` | `mixwg.py` | `voz/westgate_chill.mp3` (entra a 0,5 s) | `entregas/westgate-tower-guembe-9x16.mp4` |
| Realty ONE Group Bolivia, 31,4 s | `rog.html` | `rrog.py` | `rogaudio.py` | `mixrog.py` | `voz/rog_bolivia_chill_2024.mp3` (entra a 0,4 s) | `entregas/realty-one-group-bolivia-9x16.mp4` |

`assets/`: fotos de Westgate, logos oficiales (`westgate-white.png`, `rog-textura.png` = ROG Bolivia con círculo de textura, `one-tex.png` = círculo ONE, `rog-guembe-tex.png` = Güembe con textura).

## Reglas
- Siempre logos oficiales (ONE con textura dorada, Westgate oficial), integrados con luz: resplandor, sombra, barrido de brillo.
- Socios: Fernando Barba y Pablo Cuéllar ("socios", nunca "dueños"). Paul Viscarra no aparece nunca. "Desde 2024, también en Bolivia".
- Voz ElevenLabs "Chill" (voice_id 27pAPuZVw6Iemn1ZHJQL), eleven_v4, español neutro.

## Cómo rehacer
Requiere Python 3 con `playwright`, `numpy`, `scipy`, Google Chrome y ffmpeg. Desde esta carpeta:

```bash
mkdir -p out check
# fotos de prueba (segundos)
python3 rrog.py stills 5 12 20 28
# render en 3 partes en paralelo y unión
python3 rrog.py full 0 10.4 r1 & python3 rrog.py full 10.4 20.8 r2 & python3 rrog.py full 20.8 31.4 r3; wait
printf "file 'r1.mp4'\nfile 'r2.mp4'\nfile 'r3.mp4'\n" > out/rogl.txt
ffmpeg -f concat -safe 0 -i out/rogl.txt -c copy out/rog_video.mp4
# música + efectos (lee out/rog_events.json) y mezcla con la voz
python3 rogaudio.py && python3 mixrog.py voz/rog_bolivia_chill_2024.mp3
ffmpeg -i out/rog_video.mp4 -i out/rog_mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1:LRA=11 -c:a aac -b:a 192k -shortest final.mp4
```

Westgate igual con `rwg.py` (partes p1/p2/p3: 0–11,5 / 11,5–23 / 23–34,3, lista `out/wgl.txt`), `wgaudio.py` y `mixwg.py voz/westgate_chill.mp3`.

## Sincronía con la voz
Si cambia la narración, medir dónde empieza cada frase (silencios o marcas de palabras de ElevenLabs) y actualizar el mapeo de tiempos al final de cada HTML: `WN`/`WO` en `wg.html` y `_WN`/`_WO` en `rog.html` (tiempo nuevo → tiempo de diseño). Los eventos de sonido se ajustan solos.

Para subir a Meta: copia de 720×1280 de menos de 3,8 MB (dos pasadas de libx264, audio AAC 96k).

## Video 3: Westgate Tower Cinematic (Güembe), 33,4 s
Motor `wgpro.html` (fotos reales con Ken Burns y gradación cálida, transiciones whip con desenfoque, texto revelado por máscara, pin en la foto aérea, contador 152/17, escaneo facial, precio USD 68.040, sello de contrato certificado, cierre con logos oficiales). Render `rpro.py` (partes 0–11,4 / 11,4–22,8 / 22,8–33,4, lista `out/prol.txt`), audio `proaudio.py`, mezcla `mixpro.py voz/westgate_chill.mp3` (voz a 0,6 s). Final: `entregas/westgate-tower-cinematic-guembe-9x16.mp4`.
