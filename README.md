# Sublitex

Aplicación web para practicar las preguntas de sustentación de la tesina SOFI. Funciona con HTML, CSS y JavaScript, sin instalar dependencias ni iniciar un servidor.

## Cómo usarla

1. Descarga el repositorio como ZIP desde GitHub y descomprímelo, o clónalo.
2. Abre `index.html` en Chrome, Edge u otro navegador actual.
3. En **Tarjetas**, pulsa **Generar pregunta** y responde en voz alta. Tienes un minuto por pregunta.
4. Pulsa **Terminé** para ver la respuesta y calificarte, o **No la sé** para enviarla a repaso.
5. En **Exposición**, usa el cronómetro de 15:00 para la presentación completa o el de 6:30 para tu parte individual.
6. En **Progreso**, revisa los aciertos, el tiempo promedio y las preguntas prioritarias para repasar.

El banco inicial contiene **35 preguntas**. Puedes importar otro archivo JSON con el mismo formato que `preguntas.json`. El progreso se guarda localmente en el navegador de cada persona.

## Archivos

| Archivo | Contenido |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | Aplicación web |
| `preguntas.json`, `preguntas.js` | Banco inicial de preguntas |
| `PREGUNTAS_Y_RESPUESTAS.md` | Preguntas y respuestas para lectura |
| `generar_pdf.py` | Script para generar un PDF de estudio desde `preguntas.json` |

Mantén `index.html`, `styles.css`, `app.js` y `preguntas.js` juntos en la misma carpeta para abrir la aplicación sin conexión.

Si quieres el PDF, instala `reportlab` y ejecuta `python generar_pdf.py`. El archivo generado se llama `SOFI_Preguntas_para_memorizar.pdf` y queda en tu carpeta local.
