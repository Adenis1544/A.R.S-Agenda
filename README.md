# ADENIS R.S BARBER — PWA de Citas y Tienda

Aplicación web progresiva (PWA) estática en HTML, CSS y JavaScript vanilla para agendar citas de barbería, consultar tarjeta de fidelidad, gestionar/cancelar turnos, pedir productos a domicilio y administrar la operación básica desde un panel local.

## Características
- **Agenda en 3 pasos:** selección de servicios por categoría, modalidad (local o domicilio) y horarios con bloqueo por duración.
- **Tarjeta de fidelidad:** consulta por WhatsApp con descuentos progresivos en el 5.º y 10.º corte completado.
- **Gestión de citas:** búsqueda por teléfono para cancelar o reagendar sin perder el turno original hasta confirmar el nuevo.
- **Tienda con carrito:** filtros por categoría, cálculo de envío y envío de pedido por WhatsApp.
- **Paneles locales:** acceso para barbero y super administrador respaldados en `localStorage`, más exportación/importación JSON.
- **Soporte PWA:** manifiesto (`manifest.json`) con ícono `1000066179.jpg` y `service-worker.js` para instalación y caché.

## Probar en local
Los *Service Workers* requieren HTTP/HTTPS (no funcionan bien abriendo `index.html` con `file://`):

```bash
# Con Python
python -m http.server 8080

# O con Node (npx)
npx serve .
