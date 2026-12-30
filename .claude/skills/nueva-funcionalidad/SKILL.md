---
name: nueva-funcionalidad
description: Lleva una mejora de SYNC Open desde la idea hasta el pull request. Úsala para añadir o cambiar una función.
---

1. **Problema.** Escribe en dos frases qué rol lo tiene y cómo sabremos que está resuelto. Si no está claro, pregunta.
2. **Contexto.** Lee `docs/DOMINIO.md` y `docs/SECTOR.md` y, con el mapa de `AGENTS.md`, solo los ficheros afectados.
3. **Plan.** Propón los pasos, cada uno con su comprobación, y espera el visto bueno.
4. **Test primero.** Escribe el test que falla, incluido el caso del rol que no debe poder.
5. **Cambio mínimo** que lo hace pasar.
6. **Pantalla.** Si cambia, ábrela con `npm run dev` y el usuario del rol afectado.
7. **Revisión.** Pasa el agente `revisor` y corrige lo que encuentre.
8. **Bitácora.** Rellena una copia de `bitacora/PLANTILLA.md` con lo que ha pasado de verdad. Lo que solo sabe la persona, pregúntaselo.
9. `npm run check`.
