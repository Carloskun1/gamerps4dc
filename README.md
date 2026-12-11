# DCM // NEXHEN

Host WebKit para PS4 en firmware **14.00** y **14.02**. Marca **DCM**, edición **NEXHEN 14.00**, lema **BEYOND THE SYSTEM**.

## Qué hay aquí

```
index.html              portada (DCM // NEXHEN — Dark Dimension)
host.html               lanza la cadena con el payload elegido
cache.html              instala el host en la caché offline del navegador
style.css               diseño completo del host
js/nexhen.js            detección de firmware y acciones (fondo estático, sin animaciones)
nexhen.manifest         lista de archivos de la caché offline
nexhen.bin              payload nexHEN v1.05 (se ejecuta tras los parches de kernel)
goldhen_2.4b18.14.bin   enabler GoldHEN para 14.00 / 14.02
slopkit/                cadena kernel de 14.00 y 14.02
  jb.js                 orquestación (WebKit → parches → payload)
  afterglow.js          exploit de kernel (una etapa por firmware)
  core.js, mem.js, int64.js, ps4_offsets.js
  patches/1400.bin      641 B de parches de kernel para 14.00
  patches/1402.bin      641 B de parches de kernel para 14.02
```

## Uso

1. Abre `index.html` en el navegador de la PS4 (14.00 o 14.02).
2. Pulsa **Ejecutar nexHEN** o **Ejecutar GoldHEN**. La cadena corre sola y avisa en pantalla.
3. Opcional: **Instalar caché offline** guarda el host en la consola.

Un intento consume el vector de ese arranque. Si falla, reinicia la consola antes de reintentar.

## nexHEN

`nexhen.bin` es un payload plano (sin ELF) que arranca en su propio hilo después de que
`slopkit` abra el kernel con `1400.bin` / `1402.bin`. El stub desempaqueta la imagen,
la entrega a su cargador en el puerto 9021 y levanta uno propio si no hay ninguno.
La variante `nexHEN-PS4.elf` sirve para un `elfldr` externo y este host no la usa.

## Créditos

**DCM // NEXHEN** · Beyond the system.

La cadena `slopkit` conserva la cabecera de licencia AGPL-3.0 de su autor original en cada
archivo: es una obligación legal de la licencia, no un crédito de la portada.
