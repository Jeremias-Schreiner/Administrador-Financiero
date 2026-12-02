# Administrador Financiero

Aplicación personal para registrar ingresos, gastos, deudas y ahorros, etiquetarlos y visualizar en qué se va la plata.

El proyecto está en desarrollo y hoy es **casi todo frontend**. La interfaz funciona con datos simulados en memoria: no hay llamadas HTTP, no hay persistencia y el backend es apenas un esqueleto con un endpoint de salud. La idea es tener primero la lógica y la UI resueltas, y reemplazar los mocks por una API real más adelante.

Este README documenta el frontend: qué hace, cómo está armado, cómo fluyen los datos y por qué se tomaron ciertas decisiones.

---

## Índice

- [Estado actual](#estado-actual)
- [Stack](#stack)
- [Cómo levantarlo](#cómo-levantarlo)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Cómo funciona: de `index.html` al componente](#cómo-funciona-de-indexhtml-al-componente)
- [Navegación sin router](#navegación-sin-router)
- [Quién es dueño del estado](#quién-es-dueño-del-estado)
- [Flujo de datos](#flujo-de-datos)
- [Modelo de datos](#modelo-de-datos)
- [La capa de servicios](#la-capa-de-servicios)
- [Paginación: dos estrategias](#paginación-dos-estrategias)
- [Filtro mensual](#filtro-mensual)
- [Resumen mensual](#resumen-mensual)
- [Diseño responsive](#diseño-responsive)
- [Estilos y convenciones visuales](#estilos-y-convenciones-visuales)
- [Estados de UI y accesibilidad](#estados-de-ui-y-accesibilidad)
- [Decisiones de diseño](#decisiones-de-diseño)
- [Problemas conocidos y deuda técnica](#problemas-conocidos-y-deuda-técnica)
- [Próximos pasos](#próximos-pasos)
- [Glosario](#glosario)

---

## Estado actual

| Sección | Estado | Detalle |
| --- | --- | --- |
| Resumen | Funcional | Totales del mes por tipo, balance y gastos por etiqueta con porcentajes |
| Movimientos | Funcional | Lista paginada y filtrada por mes/año, crear, editar y eliminar (borrado lógico) |
| Etiquetas | Funcional | CRUD completo con borrado lógico ("Desuso") y paginado en el cliente |
| Gráfico | Pendiente | Placeholder; `recharts` está instalado pero sin usar |
| Tema | Funcional | Claro/oscuro con tokens CSS; oscuro por defecto y persistencia en `localStorage` |
| Backend | Esqueleto | FastAPI con `GET /` que devuelve `{"status": "ok"}` |
| Base de datos | Sin uso | Postgres levantado por Docker, sin modelos ni migraciones |
| Autenticación | Pendiente | No existe login ni separación de usuarios |

Todo el CRUD de movimientos y de etiquetas funciona contra **mocks en memoria** (`src/Servicios/`). Al recargar la página, los datos vuelven al estado inicial.

---

## Stack

**Frontend**

- React 18 (componentes de función, hooks, `StrictMode`)
- Vite 5 (dev server con HMR y build)
- Tailwind CSS 3 (estilos utilitarios, mobile-first)
- `recharts` 2 (instalado para el gráfico futuro)
- JavaScript con JSX, sin TypeScript

**Backend e infraestructura**

- Python 3.12 + FastAPI + Uvicorn (esqueleto)
- PostgreSQL 16
- Docker Compose (tres contenedores: `db`, `backend`, `frontend`)

No hay React Router, ni librería de estado global, ni cliente HTTP, ni tests, ni linter configurado.

---

## Cómo levantarlo

### Con Docker (recomendado)

```bash
cp .env.example .env     # en PowerShell: Copy-Item .env.example .env
docker compose up --build
```

| Servicio | URL | Notas |
| --- | --- | --- |
| Frontend | http://localhost:5173 | Vite con hot-reload |
| Backend | http://localhost:8000 | Solo `GET /` por ahora |
| Postgres | localhost:5432 | Credenciales del `.env` |

El contenedor del frontend monta `./frontend` como volumen y usa un volumen anónimo para `node_modules`. Si cambiás `package.json`, hay que reconstruir la imagen.

### Sin Docker

```bash
cd frontend
npm install
npm run dev
```

Requiere Node 20 o superior. Scripts disponibles: `dev`, `build`, `preview`.

> Los datos viven en memoria: recargar el navegador descarta los cambios. Es intencional, para no depender de la base hasta que exista la API.

---

## Estructura del proyecto

```text
Administrador-Financiero/
├── docker-compose.yml
├── .env.example
├── backend/
│   └── app/main.py            # FastAPI mínimo, sin endpoints de negocio
└── frontend/
    ├── index.html             # HTML base, fuentes, favicon y script anti-flash del tema
    ├── vite.config.js
    ├── tailwind.config.js     # tokens de color, darkMode y tipografías
    └── src/
        ├── main.jsx           # punto de entrada de React
        ├── App.jsx            # renderiza Panel
        ├── index.css          # directivas de Tailwind y variables de tema
        ├── Paginas/           # vistas de primer nivel
        │   ├── Panel.jsx
        │   ├── Resumen.jsx
        │   ├── Movimientos.jsx
        │   ├── Etiquetas.jsx
        │   └── Graficos.jsx
        ├── Estructuras/       # piezas de layout reutilizables
        │   ├── Layout.jsx
        │   ├── Tabs.jsx
        │   ├── Modal.jsx
        │   └── BarraAcciones.jsx
        ├── Componentes/       # UI de dominio y controles
        │   ├── Movimiento.jsx
        │   ├── FormularioMovimiento.jsx
        │   ├── ConfirmarEliminacion.jsx
        │   ├── AccionesFila.jsx
        │   ├── Etiqueta.jsx
        │   ├── FilaEtiqueta.jsx
        │   ├── FormularioEtiqueta.jsx
        │   ├── SelectorPeriodo.jsx
        │   ├── BotonTema.jsx
        │   ├── Paginado.jsx
        │   └── BotonAgregar.jsx
        ├── Servicios/         # "API" simulada
        │   ├── etiquetas.js
        │   ├── movimientos.js
        │   └── simulador.js
        ├── Constantes/
        │   ├── estilos.js     # colores de etiquetas y tipos de movimiento
        │   └── fechas.js      # nombres de los meses
        └── Utils/
            └── fechas.js      # formato de fechas y período actual
```

### Qué va en cada carpeta

| Carpeta | Responsabilidad |
| --- | --- |
| `Paginas/` | Una vista por sección. Orquestan datos, estado y composición. |
| `Estructuras/` | Envoltorios de layout sin lógica de negocio: marco, tabs, modal, barra inferior. |
| `Componentes/` | Piezas de UI: filas, formularios, badges, paginador. |
| `Servicios/` | Acceso a datos. Hoy mock; mañana HTTP. Los componentes no saben de dónde vienen los datos. |
| `Constantes/` | Valores compartidos que no cambian: colores, estilos por tipo y nombres de meses. |
| `Utils/` | Funciones puras sin React, como formatear una fecha o calcular el período actual. |

La regla implícita: **las páginas hablan con los servicios; los componentes reciben props y emiten eventos**. Así, cambiar el mock por una API no obliga a tocar la UI.

---

## Cómo funciona: de `index.html` al componente

```text
index.html
  └── <div id="root">
        └── src/main.jsx
              └── <StrictMode>
                    └── <App>
                          └── <Panel>        ← dueño de la vista, las etiquetas y el período
                                └── <Layout>
                                      ├── <Tabs>
                                      └── sección activa
```

1. `index.html` carga `/src/main.jsx` como módulo ES.
2. `main.jsx` monta React sobre `#root` y activa `StrictMode`.
3. `App.jsx` solo devuelve `<Panel />`; no tiene lógica.
4. `Panel` es el componente raíz real: mantiene la sección visible, el catálogo de etiquetas y el período seleccionado.
5. `Layout` aplica el marco visual: fondo, ancho máximo, padding y título.

> `StrictMode` ejecuta los efectos dos veces en desarrollo. Por eso `Panel` y `Movimientos` usan una bandera `cancelado` en el cleanup: evitan que la primera respuesta (la descartada) pise el estado.

### Árbol de componentes por sección

```text
Panel
├── Layout
│   ├── header con título y BotonTema
│   ├── Tabs
│   ├── SelectorPeriodo        (salvo en Etiquetas)
│   └── sección activa
│
├── Resumen
│   ├── tarjetas por tipo
│   ├── balance
│   └── tabla de gastos por etiqueta
│
├── Movimientos
│   ├── Movimiento
│   │   ├── Etiqueta
│   │   └── AccionesFila
│   ├── Modal
│   │   ├── FormularioMovimiento
│   │   └── ConfirmarEliminacion
│   └── BarraAcciones
│       ├── BotonAgregar
│       └── Paginado
│
├── Etiquetas
│   ├── FilaEtiqueta
│   └── BarraAcciones
│       ├── BotonAgregar
│       └── Paginado
│
└── Graficos                   (placeholder)
```

---

## Navegación sin router

No hay URLs por sección. `Panel` guarda `vista` en `useState` y renderiza una de las cuatro páginas:

```jsx
const [vista, setVista] = useState('resumen')

const SECCIONES = [
  { id: 'resumen', texto: 'Resumen' },
  { id: 'movimientos', texto: 'Menú' },
  { id: 'etiquetas', texto: 'Etiquetas' },
  { id: 'graficos', texto: 'Gráfico' },
]
```

`Tabs` es un componente **controlado**: recibe `items`, la sección `activa` y `alCambiar`. No guarda estado propio; solo avisa qué se clickeó.

```jsx
<Tabs items={SECCIONES} activa={vista} alCambiar={setVista} />
```

Consecuencias de esta decisión:

- Recargar siempre vuelve a `resumen`.
- No se puede compartir un link a Etiquetas ni usar el botón Atrás.
- Al cambiar de sección se **desmonta** la página anterior: se pierde la página del paginador y los modales abiertos.
- Para un panel personal es aceptable; cuando haya login y rutas de admin, lo natural es migrar a React Router y mover las vistas a `Paginas/Admin/`.

---

## Quién es dueño del estado

| Estado | Vive en | Tipo | Motivo |
| --- | --- | --- | --- |
| `vista` | `Panel` | `useState` | Decide qué página se muestra |
| `etiquetas` | `Panel` | `useState` | Catálogo completo, compartido por Resumen, Movimientos, Etiquetas y Gráfico |
| `etiquetasActivas` | `Panel` | `useState` | Subconjunto para el formulario de movimientos |
| `errorEtiquetas` | `Panel` | `useState` | Error de carga del catálogo |
| `periodo` | `Panel` | `useState` | Filtro compartido por resumen, movimientos y, más adelante, gráfico |
| `resumen`, `error` | `Resumen` | `useState` | Respuesta del período y error de carga |
| `pagina` | `Movimientos` | `useState` | Cambia por interacción del usuario |
| `paginasData` | `Movimientos` | `useState` | Respuesta paginada del servicio |
| `cargado` / `error` | `Movimientos` | `useState` | Feedback de red |
| `modalActivo`, `movimientoEditando`, `movimientoEliminando` | `Movimientos` | `useState` | Máquina de estados del modal |
| `pagina` | `Etiquetas` | `useState` | Cambia por interacción del usuario |
| `expandido` | `Movimiento` | `useState` | Acordeón mobile de cada fila |
| `movimientoNuevo`, `movimientoEnviado` | `FormularioMovimiento` | `useState` | Borrador del formulario |

### Por qué las etiquetas viven en `Panel`

`Panel` carga el catálogo una sola vez y lo pasa hacia abajo:

- `Resumen` lo usa para resolver `etiquetaId → nombre` y color en la tabla de gastos, incluidas las etiquetas dadas de baja.
- `Movimientos` lo necesita para resolver `etiquetaId → etiqueta` y mostrar el badge de cada fila, incluso si la etiqueta está inactiva.
- `Etiquetas` lo muestra en la tabla, sin volver a pedirlo.
- `Graficos` lo va a necesitar para nombres y colores.

Si cada página pidiera sus propias etiquetas, habría varias copias y varias fuentes de verdad. Con el catálogo en `Panel` hay una sola carga y una sola recarga (`recargarEtiquetas`), que se pasa como `alCambiarEtiquetas` para después de crear, editar o desactivar.

### Por qué hay dos listas (`etiquetas` y `etiquetasActivas`)

- `etiquetas`: todas, para mostrar y para resolver badges de movimientos viejos.
- `etiquetasActivas`: solo las activas, porque el formulario de movimientos no debería permitir elegir una etiqueta dada de baja.

Se piden juntas con `Promise.all` para no encadenar dos esperas.

### Por qué el período vive en `Panel`

Es el mismo razonamiento que las etiquetas: lo usan `Movimientos` y `Resumen` hoy, y lo va a necesitar `Gráfico`. Si viviera dentro de `Movimientos`, cambiar de pestaña perdería la selección y habría que subirlo después.

La consecuencia de tenerlo en memoria es que se pierde al recargar y vuelve al mes actual. Es intencional: el caso de uso es cargar el mes en curso.

`<Movimientos>` lleva `key={`${anio}-${mes}`}`. No es para una lista: es la forma de resetear el estado interno (página, carga, datos) cuando cambia el período, sin un `useEffect` que sincronice a mano.

### Regla que se sigue

- **`useState`** para lo que cambia por interacción y no se puede calcular: página actual, modal abierto, texto del formulario.
- **`const` derivado** para lo que sale de props o estado: `paginasCant`, `paginaActual`, `inicio`, la porción visible, las clases condicionales.
- Nunca estado para algo que se recalcula solo, porque hay que sincronizarlo a mano.

---

## Flujo de datos

### Carga inicial

```text
Panel (mount)
  └── useEffect
        └── Promise.all([obtenerEtiquetas(), obtenerEtiquetasActivas()])
              ├── setEtiquetas(todas)
              ├── setEtiquetasActivas(activas)
              └── setErrorEtiquetas(null)
                    ↓ props
        ├── Resumen(etiquetas, mes, anio)           → su propio fetch del resumen
        ├── Movimientos(etiquetas, etiquetasActivas) → su propio fetch de movimientos
        ├── Etiquetas(etiquetas, alCambiarEtiquetas) → solo render
        └── Graficos(etiquetas)                      → futuro gráfico
```

### Movimientos: paginación en el servidor

```text
Cambia la página, o el período (que remonta el componente por key)
  └── useEffect([pagina])
        └── cargarPaginas()
              └── obtenerMovimientos({ pagina, mes, anio })
                    └── { movimientos, paginasCant, total }
                          ├── fuera de rango → setPagina(...) y reintenta
                          └── setPaginasData(...) → render de la página
```

Cada cambio de página es un pedido nuevo: el servicio filtra, ordena y corta la página. El cliente nunca tiene la lista completa.

### Crear, editar y eliminar un movimiento

```text
Click en + / lápiz / tacho
  └── abre Modal con uno de tres estados
        ├── crear:     FormularioMovimiento sin datos
        ├── editar:    FormularioMovimiento con movimientoEditando
        └── eliminar:  ConfirmarEliminacion
              └── servicio (crearMovimiento / editarMovimiento / eliminarMovimiento)
                    └── cerrar modal + recargar
```

`recargarLista()` tiene un detalle: si estás en la página 1, vuelve a pedirla; si estás en otra, hace `setPagina(1)`. El efecto de `[pagina]` se encarga de la recarga. Así no hay dos fetches ni queda una lista vieja.

### Etiquetas: todo en el cliente

```text
Panel ya cargó etiquetas
  └── Etiquetas recibe la lista completa
        ├── calcula paginasCant y la porción visible con slice
        ├── renderiza la página
        └── BarraAcciones cambia pagina (solo estado local)
```

No hay fetch en `Etiquetas`. Cambiar de página no dispara ninguna espera: es un `slice` sobre datos que ya están en memoria.

### Resumen: un pedido por período

```text
Cambia el período (o monta la pestaña)
  └── useEffect([mes, anio])
        ├── setResumen(null)          → vuelve a "Cargando..."
        └── obtenerResumen({ mes, anio })
              └── { cantidad, totales, balance, porEtiqueta }
                    ├── cantidad === 0 → estado vacío
                    ├── totales       → cuatro tarjetas
                    ├── balance       → línea destacada
                    └── porEtiqueta   → tabla de gastos (filtrada y ordenada acá)
```

A diferencia de `Movimientos`, no lleva `key` en `Panel`: la página no tiene paginado propio, así que el `useEffect` con `[mes, anio]` alcanza. El `setResumen(null)` evita mostrar los números del mes anterior mientras llega la respuesta.

---

## Modelo de datos

### Etiqueta

```js
{
  id: 1004,
  nombre: "Gasto Irresponsable",
  color: "bg-red-600",   // clase de Tailwind, no un hex
  activa: false
}
```

| Campo | Tipo | Notas |
| --- | --- | --- |
| `id` | number | Generado por el simulador |
| `nombre` | string | Sin validación de duplicados |
| `color` | string | Clase completa de Tailwind (`bg-*`) |
| `activa` | boolean | `false` equivale a "dada de baja" (borrado lógico) |

### Movimiento

```js
{
  id: 1001,
  tipo: "Gasto",              // clave de TIPOS_MOVIMIENTO
  monto: 5336.18,             // número, en ARS
  descripcion: "Comida + Speed",
  etiquetaId: 1000,           // referencia lógica a una etiqueta
  fecha: "2026-09-15",        // ISO, sin hora ni zona
  eliminado: false
}
```

| Campo | Tipo | Notas |
| --- | --- | --- |
| `tipo` | `"Ingreso" \| "Gasto" \| "Deuda" \| "Ahorro"` | Es a la vez dato y clave de estilos |
| `monto` | number | Positivo siempre; el signo lo da el tipo al mostrarse |
| `etiquetaId` | number | No hay integridad referencial: puede apuntar a una etiqueta inactiva o inexistente |
| `fecha` | string ISO | Se ordena con `localeCompare`, no con `Date` |
| `eliminado` | boolean | Borrado lógico: el registro sigue existiendo, pero no se lista |

Las fechas se guardan como texto `YYYY-MM-DD` y se formatean recién al renderizar. Ventaja: no hay corrimientos de zona horaria al convertir `Date → string`. Desventaja: cualquier cálculo de fechas necesita parsear.

---

## La capa de servicios

`src/Servicios/` simula una API:

- Todas las funciones son `async`.
- Todas esperan entre 200 y 500 ms (`esperar()`) para que la UI tenga estados de carga reales.
- Los datos viven en arrays a nivel de módulo. Persisten mientras dure la pestaña; se resetean al recargar.
- Los IDs salen de contadores en `simulador.js`.
- Ninguna función falla: no hay errores de red simulados. Los `try/catch` de la UI existen, pero hoy no se pueden disparar.

### Contratos

```js
// etiquetas.js
obtenerEtiquetas()                 // → Etiqueta[]
obtenerEtiquetasActivas()          // → Etiqueta[]
crearEtiqueta({ nombre, color })   // → Etiqueta
editarEtiqueta(id, cambios)        // → Etiqueta | null
eliminarEtiqueta(id)               // → Etiqueta | null  (activa = false)

// movimientos.js
obtenerMovimientos({ pagina, porPagina, mes, anio })
  // → { movimientos: Movimiento[], paginasCant: number, total: number }
  // mes/anio opcionales: sin ellos devuelve todos los períodos
obtenerResumen({ mes, anio })
  // → { cantidad, totales, balance, porEtiqueta }
crearMovimiento(datos)             // → Movimiento
editarMovimiento(id, cambios)      // → Movimiento | null
eliminarMovimiento(id)             // → Movimiento | null  (eliminado = true)
obtenerMovimientosEliminados()     // → Movimiento[]        (sin uso en la UI)
eliminarMovimientoDefinitivo(id)   // → Movimiento | null   (sin uso en la UI)
```

### Detalles que importan

- `obtenerEtiquetas()` devuelve una **copia del array** (`[...etiquetas]`), pero los objetos son los mismos. Tratar el resultado como inmutable: mutar un objeto devuelto modifica el "servidor" mock.
- `obtenerMovimientos()` descarta los eliminados, **filtra por período**, ordena por fecha descendente y recién ahí corta la página. El orden importa: filtrar después del corte haría que la página mezcle meses. El `filter` crea un array nuevo, así que el `sort` no altera el original.
- El filtro compara strings (`fecha.slice(0, 7) === "2026-09"`) y no `new Date(fecha).getMonth()`: una fecha ISO sin hora se interpreta como UTC y en Argentina cae el día anterior.
- `obtenerMovimientos()` y `obtenerResumen()` comparten `movimientosDelPeriodo(mes, anio)`, una función privada del módulo. Una sola definición del filtro para las dos vistas; el backend la reemplaza por un `WHERE` sobre el período.
- El borrado es lógico en ambos dominios: `eliminado` y `activa`. Los registros siguen en memoria.
- `crearMovimiento()` y `crearEtiqueta()` no validan nada: aceptan tipos inválidos, montos negativos, etiquetas inexistentes o nombres repetidos. La validación hoy es solo la del HTML (`required`).
- `editarMovimiento()` hace `Object.assign`, así que acepta cualquier campo, incluido `id` o `eliminado`, si el llamador los manda.

### IDs

```js
let idEtiquetas = 1006     // último id de la semilla de etiquetas
let idMovimientos = 1022   // último id de la semilla de movimientos

generarIdEtiquetas()       // incrementa y devuelve → 1007, 1008...
generarIdMovimientos()     // incrementa y devuelve → 1014, 1015...
```

Si agregás datos de ejemplo, actualizá el contador correspondiente. Si no, el próximo registro creado choca con un id existente.

---

## Paginación: dos estrategias

El proyecto usa dos enfoques distintos, y la diferencia es deliberada.

| | Movimientos | Etiquetas |
| --- | --- | --- |
| Dónde se pagina | Servicio | Componente |
| Quién conoce el total | Servicio (`paginasCant`) | Cliente (`etiquetas.length`) |
| Al cambiar de página | Nuevo pedido | `slice` local |
| Estado | `pagina` + `paginasData` | `pagina` |
| Datos en memoria del cliente | Solo la página actual | Catálogo completo |

### Movimientos: paginación de servidor

```js
const { movimientos, paginasCant } = paginasData
```

El servicio hace:

```js
const movimientosAux = movimientos
  .filter((mov) => !mov.eliminado)
  .sort((a, b) => b.fecha.localeCompare(a.fecha))

const paginaMovimiento = movimientosAux.slice(inicio, fin)
return { movimientos: paginaMovimiento, paginasCant: Math.ceil(total / porPagina) }
```

La UI además se protege de páginas inválidas:

- Si no hay movimientos y no estás en la página 1, vuelve a la 1.
- Si la página pedida supera `paginasCant`, se corrige a la última.

Eso cubre el caso de eliminar el último movimiento de la última página.

### Etiquetas: paginación de cliente

```js
const POR_PAGINA = 5
const [pagina, setPagina] = useState(1)

const paginasCant = Math.ceil(etiquetas.length / POR_PAGINA)
const paginaActual = Math.min(pagina, Math.max(1, paginasCant))
const inicio = (paginaActual - 1) * POR_PAGINA
const etiquetasPagina = etiquetas.slice(inicio, inicio + POR_PAGINA)
```

Por qué acá sí se trae todo:

- Son pocas etiquetas y no se espera que crezcan como los movimientos.
- `Panel` necesita el catálogo completo de todos modos, para los badges de movimientos y el gráfico.
- Paginar en el servicio obligaría a `Panel` a pedir dos cosas distintas (todas y una página) y duplicaría la fuente de verdad.

`paginaActual` es un valor derivado que limita la página guardada al rango válido. `etiquetasPagina` es solo un `slice`, no muta la prop.

### El paginador

`Paginado` es tonto: recibe `pagina`, `paginasCant` y `setPagina`.

- Si hay 0 o 1 páginas, no renderiza nada.
- En mobile muestra `2/5`; desde `sm` muestra los números.
- Deshabilita anterior en la primera y siguiente en la última.
- Usa `setPagina((p) => p - 1)` para no depender de un valor viejo.

`BarraAcciones` lo combina con el botón `+` en una grilla de tres columnas: hueco a la izquierda, botón al centro, paginador a la derecha. Es la misma barra en las dos secciones.

---

## Filtro mensual

La lista de movimientos se ve **de a un mes**. El selector está debajo de las pestañas y muestra mes y año.

### Dónde vive el estado

`Panel` guarda `periodo` como `{ mes, anio }` y lo pasa a `Movimientos`. Al recargar vuelve al mes actual, y cuando entre el router pasa a la URL (`?mes=2026-12`): un solo dueño, un solo cambio.

### El servicio filtra antes de paginar

`obtenerMovimientos({ pagina, porPagina, mes, anio })` hace, en orden:

1. descarta eliminados,
2. descarta los de otro período,
3. ordena por fecha descendente,
4. corta la página.

Si el filtro fuera después del corte, la página 1 traería 5 movimientos de septiembre y la 2 mezclaría agosto: el paginador mentiría.

`mes` y `anio` son opcionales. Sin ellos devuelve todo, así el mismo contrato sirve para una vista histórica y para el backend (`GET /movimientos?mes=12&anio=2026`).

### Por qué se compara el string y no `Date`

```js
mov.fecha.slice(0, 7) === `${anio}-${String(mes).padStart(2, "0")}`
```

`new Date("2026-09-01")` se interpreta como UTC. En Argentina (UTC−3) cae el 31 de agosto a las 21, y `getMonth()` devuelve agosto. Comparar `"2026-09"` contra el string no tiene zona horaria ni parseo.

### Guardar un movimiento de otro mes

Si estás mirando diciembre y guardás un gasto con fecha 15/09, el movimiento no puede desaparecer de la vista:

1. `FormularioMovimiento` le pasa los datos guardados a `Movimientos` (`alGuardar(datos)`).
2. `Movimientos` compara el mes de `datos.fecha` con el período actual.
3. Si difieren, pide el cambio a `Panel` y **no recarga a mano**: el `key` remonta el componente con el mes nuevo y el `useEffect` ya pide la página 1.

La fecha inicial del formulario acompaña:

| Estás mirando | Fecha inicial |
| --- | --- |
| El mes actual | Hoy |
| Otro mes | El día 1 de ese mes |
| Editando | La fecha original del movimiento |

### Estado vacío

Un mes sin movimientos muestra "No hay movimientos en julio de 2026." y, si no estás en el mes actual, un botón **Ir al mes actual**.

Los meses en español van en minúscula dentro de una oración: `nombreMes()` devuelve minúscula, mientras `MESES` (para los `<select>`) viene capitalizado.

### Limitaciones

- El selector de años muestra los últimos 10, más el año seleccionado si quedó fuera de esa ventana. La regla definitiva es "desde el año más viejo con datos", que llega con el backend.
- Los `<select>` son nativos: en Firefox el desplegable no sigue el tema oscuro. Se resuelve recién si se arma un selector propio.

---

## Resumen mensual

Es la pestaña inicial: el dashboard del período seleccionado. Responde *"¿cómo vengo este mes?"* antes de mostrar el detalle.

### Qué muestra

| Bloque | Contenido |
| --- | --- |
| Cuatro tarjetas | Total de `Ingreso`, `Gasto`, `Ahorro` y `Deuda` del período |
| Balance | `totales.Ingreso − totales.Gasto` |
| Tabla | Gastos agrupados por etiqueta, con monto y porcentaje sobre el total de gastos |

Los importes usan los colores de `TIPOS_MOVIMIENTO` (`claseTexto`), y el balance se pinta verde si es mayor o igual a cero y rojo si es negativo.

### El contrato

```js
obtenerResumen({ mes, anio })
// → {
//     cantidad: 8,
//     totales: { Ingreso: 1700000, Gasto: 449526.18, Ahorro: 200000, Deuda: 54526.41 },
//     balance: 1250473.82,
//     porEtiqueta: [
//       { etiquetaId: 1004, cantidad: 2, porTipo: { Deuda: 54526.41, Gasto: 15400 } },
//       { etiquetaId: 1005, cantidad: 1, porTipo: { Ahorro: 200000 } },
//       ...
//     ],
//   }
```

La forma es estable: `totales` siempre trae las cuatro claves (en cero si no hubo movimientos) y `porEtiqueta` siempre es un array. Un mes sin movimientos devuelve `cantidad: 0`, todo en cero y `porEtiqueta: []`.

### `porTipo` en vez de un `total`

Cada etiqueta acumula sus montos **separados por tipo**:

```js
{ etiquetaId: 1004, cantidad: 2, porTipo: { Deuda: 54526.41, Gasto: 15400 } }
```

No hay un campo `total` que sume todo, y es a propósito. Sumar $ 54.526,41 de deuda con $ 15.400 de gasto da un número que no responde ninguna pregunta: no es "cuánto gasté" ni "cuánto me quedó". Cada consumidor usa la clave que necesita:

```js
resumen.porEtiqueta.filter((e) => e.porTipo.Gasto)               // etiquetas con gasto
resumen.porEtiqueta.filter((e) => e.porTipo.Ingreso)             // etiquetas con ingreso
```

`cantidad` es la cantidad de movimientos de esa etiqueta en el período, sin importar el tipo.

### El balance no incluye Ahorro ni Deuda

```js
balance: totales.Ingreso - totales.Gasto
```

Ahorro no es un gasto: la plata sale de la cuenta pero sigue siendo tuya, y restarla haría que el mes en que más ahorrás parezca el peor. Deuda es mixta: hoy los datos son **pagos** de cuotas (egresos reales), pero cuando llegue `operacion` el alta de una deuda va a ser lo contrario, deuda nueva que no sacó plata hoy. Por eso ninguno de los dos entra en la resta; se muestran en sus tarjetas y la línea de balance aclara en pantalla qué incluye.

Si más adelante hace falta el otro número, es una métrica distinta con nombre explícito (*flujo de caja* = `Ingreso − Gasto − Ahorro − Deuda`), no un cambio silencioso del balance.

### Los porcentajes

Se calculan en la página, sobre el total del **tipo** que se muestra:

```js
const porcentaje = (porTipo.Gasto / resumen.totales.Gasto) * 100
```

Nunca sobre el volumen de la etiqueta, que mezcla tipos. El denominador es seguro: la tabla solo se renderiza si hay al menos una etiqueta con gasto, así que `totales.Gasto` no puede ser cero.

### El orden vive en la vista

El servicio **no ordena** `porEtiqueta`. La tabla de gastos ordena por gasto:

```js
const gastos = resumen.porEtiqueta
  .filter((e) => e.porTipo.Gasto)
  .sort((a, b) => b.porTipo.Gasto - a.porTipo.Gasto)
```

`filter` devuelve un array nuevo, así que el `sort` no muta la respuesta del servicio. Si mañana la tabla muestra ingresos, se reordena por `porTipo.Ingreso` sin tocar el servicio.

### Un solo recorrido

`obtenerResumen` acumula totales globales y por etiqueta en la misma pasada, con un `Map` cuya clave es `etiquetaId`. Es el patrón que después replica el backend con `GROUP BY etiqueta_id, tipo`:

```js
for (const mov of movimientoPeriodo) {
  totales[mov.tipo] = (totales[mov.tipo] ?? 0) + mov.monto

  const acumulado = acumuladorPorEtiqueta.get(mov.etiquetaId) ?? {
    cantidad: 0,
    porTipo: {}
  }

  acumulado.cantidad += 1
  acumulado.porTipo[mov.tipo] = (acumulado.porTipo[mov.tipo] ?? 0) + mov.monto
  acumuladorPorEtiqueta.set(mov.etiquetaId, acumulado)
}
```

El `?? 0` protege contra un tipo inesperado: sin él, `undefined + monto` daría `NaN` y contaminaría la tarjeta.

### Estado vacío

Mismo criterio que `Movimientos`: si `cantidad === 0`, se muestra "No hay movimientos en {mes} de {año}." y, si el período no es el actual, el botón **Ir al mes actual**.

Hay un segundo caso, más raro: un mes con movimientos pero sin gastos (solo ingresos o solo ahorro). Ahí las tarjetas y el balance se muestran igual, y en lugar de la tabla aparece "No hubo gastos en {mes} de {año}."

### Detalles de la tabla

- La columna **Etiqueta** resuelve `etiquetaId → nombre` con el catálogo que recibe de `Panel`, e incluye un punto con el color de la etiqueta. Si la etiqueta ya no existe, cae en `Etiqueta {id}` con punto gris.
- Las etiquetas dadas de baja se muestran igual: el historial no se reescribe.
- Monto y porcentaje llevan `whitespace-nowrap` para que los importes no se corten en dos líneas en mobile.
- El pie repite el total de gastos, que coincide con la suma de las filas.

### Lo que todavía no muestra

- **Ingresos por etiqueta**: es el mismo bloque con `porTipo.Ingreso`. No se agregó porque hoy hay una sola fuente de ingreso y no aporta.
- **Desglose de Ahorro y Deuda por etiqueta**: aparecen solo como totales en las tarjetas.
- **Comparación con meses anteriores**: requiere la serie temporal que va a consumir `Gráfico`.

---

## Diseño responsive

Tailwind es mobile-first: los estilos base aplican a celular y los prefijos (`sm:`, `lg:`) agregan cambios hacia arriba.

| Prefijo | Desde | Uso en el proyecto |
| --- | --- | --- |
| `sm` | 640 px | Números del paginador, padding de filas, botones del modal en fila |
| `lg` | 1024 px | Tabla de movimientos vs. acordeón, modal como tarjeta centrada |

### Movimientos: dos renders, una fila

- **Mobile / tablet (`< lg`)**: cada movimiento es un acordeón. Se ve la descripción grande; al tocar, se despliegan fecha, tipo, etiqueta, monto y acciones.
- **Desktop (`lg+`)**: fila de tabla con fecha, badge de etiqueta, descripción, monto y acciones alineadas.

No es la misma fila reacomodada con CSS: son dos bloques distintos, uno oculto en cada breakpoint. Cuesta duplicar markup, pero permite una experiencia mucho mejor que una tabla aplastada.

### Patrones que se repiten

```jsx
<div className="flex items-center gap-3 px-4 py-4 sm:px-6">
  <span className="h-3 w-3 shrink-0 rounded-full ..." />
  <span className="min-w-0 flex-1 truncate ...">{nombre}</span>
  <span className="shrink-0 ...">Activa</span>
</div>
```

- `flex-1` + `min-w-0` + `truncate`: el texto largo se corta con puntos suspensivos en vez de romper la fila.
- `shrink-0`: el punto de color y el badge nunca se achican.
- `title={nombre}`: el nombre completo aparece al pasar el mouse cuando está truncado.
- `flex-wrap` en footers para que el contador y el paginador se acomoden en pantallas chicas.

### Modal

- En mobile ocupa toda la pantalla, con header sticky y scroll interno.
- Desde `lg` es una tarjeta centrada, con máximo `90vh` de alto y `max-w-lg` de ancho.
- Click en el fondo cierra; click dentro no (`stopPropagation`).

### Tabla angosta

La lista de etiquetas no usa tabla HTML: usa `ul`/`li` con flex. Es más simple de hacer responsive y evita el scroll horizontal.

---

## Estilos y convenciones visuales

### Paleta y tema

Los colores base son variables CSS definidas en `src/index.css` y expuestas en `tailwind.config.js`:

| Token | Claro | Oscuro | Uso |
| --- | --- | --- | --- |
| `--paper` | `247 245 240` | `18 22 26` | Fondo general |
| `--ink` | `28 35 33` | `230 227 220` | Texto principal; con opacidad (`ink/60`, `ink/10`) para secundarios y bordes |
| `--surface` | `255 255 255` | `26 32 36` | Inputs, botones y tarjetas |
| `--scrim` | `28 35 33` | `0 0 0` | Velo del modal |

Están en canales RGB (`rgb(var(--ink) / <alpha-value>)`) para que las opacidades de Tailwind sigan funcionando. `darkMode: 'class'`: el tema se activa con la clase `dark` en `<html>`.

- **Oscuro por defecto.** El script inline del `<head>` aplica la clase antes de que React monte, leyendo `localStorage.tema`; si vale `'light'`, arranca claro. Sin ese script habría un flash claro en cada recarga.
- `BotonTema` lee la clase del DOM y alterna clase + `localStorage`.
- Regla para componentes nuevos: `bg-paper`, `text-ink`, `bg-surface`, `bg-scrim`; `dark:` solo para acentos (pills, montos, tabs).
- `.dark` agrega `color-scheme: dark` para que selects, date pickers y scrollbars nativos acompañen.

Colores fijos (no dependen del tema): `moss` `#3A5A40` (sin uso) y `clay` `#B5651D` (deudas).

Tipografías: Inter para texto y JetBrains Mono declarada aunque sin uso; los números se alinean con `tabular-nums`.

### Clases guardadas en datos

```js
export const COLORES_ETIQUETAS = Object.freeze({
  AZUL: 'bg-blue-500',
  ROJO: 'bg-red-600',
  VERDE: 'bg-green-600',
  AMARILLO: 'bg-yellow-400',
})
```

La etiqueta guarda `color: 'bg-red-600'` y la UI lo concatena:

```jsx
<span className={`... ${etiqueta.color}`} />
```

Funciona porque Tailwind escanea el código y esas clases aparecen como strings literales. **Nunca** construir clases dinámicamente (`bg-${nombre}`): el escáner no las ve y no se generan.

Esta decisión mezcla presentación con datos. Es práctica para un mock; con una API real conviene guardar un identificador (`"rojo"`) o un hex y mapear a clases en el frontend.

### Tipos de movimiento

```js
export const TIPOS_MOVIMIENTO = Object.freeze({
  Ingreso: { signo: '+', claseTexto: 'text-lime-500 dark:text-lime-400', colorGrafico: '#84CC16' },
  Gasto:   { signo: '-', claseTexto: 'text-red-700 dark:text-red-400',   colorGrafico: '#B91C1C' },
  Deuda:   { signo: '-', claseTexto: 'text-clay dark:text-orange-400',   colorGrafico: '#B5651D' },
  Ahorro:  { signo: '',  claseTexto: 'text-blue-700 dark:text-blue-400', colorGrafico: '#1D4ED8' },
})
```

Se usa para tres cosas: opciones del `<select>`, color y signo del monto, y el color futuro del gráfico. Las claves son los valores que se guardan en `movimiento.tipo`, así que agregar un tipo implica tocar este objeto y nada más (por ahora).

### Formato de números y fechas

- Montos: `monto.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' })`. `Resumen` crea sus `Intl.NumberFormat` una sola vez a nivel de módulo, en lugar de instanciarlos en cada render.
- Fechas: `formatearFecha('2026-09-15')` → `15/09/26` (día/mes/año de dos dígitos).
- El formulario arranca con una fecha coherente con el período: hoy si es el mes actual, el día 1 si es otro mes, y la fecha original al editar. Se genera en horario local, no con `toISOString()`, para no salir un día antes por la zona horaria.

---

## Estados de UI y accesibilidad

### Carga, error y vacío

| Pantalla | Carga | Error | Vacío |
| --- | --- | --- | --- |
| Panel (etiquetas) | Sin indicador | Mensaje rojo si falla | — |
| Movimientos | `Cargando movimientos...` | Mensaje rojo | "No hay movimientos en {mes} de {año}" + botón **Ir al mes actual** |
| Resumen | `Cargando resumen...` | Mensaje rojo | "No hay movimientos en {mes} de {año}" + botón **Ir al mes actual** |
| Etiquetas | Sin indicador | No maneja | `Todavía no hay etiquetas cargadas.` |

`Movimientos` además baja la opacidad de la lista (`opacity-50`) mientras recarga, en vez de desmontarla. Eso evita el salto de layout al cambiar de página.

### Accesibilidad

Lo que ya está:

- `nav role="tablist"` y botones `role="tab"` con `aria-selected`.
- `aria-label` en botones de ícono (cerrar, anterior, siguiente, editar, eliminar).
- `aria-expanded` en el acordeón mobile.
- Modal con `role="dialog"`, `aria-modal` y `aria-label` con el título.
- `aria-current="page"` en la página activa del paginador.
- Texto truncado con `title` para ver el completo.

Lo que falta:

- El modal no atrapa el foco ni se cierra con `Escape`.
- Los tabs no están vinculados a su panel (`aria-controls` / `role="tabpanel"`).
- El badge amarillo usa texto blanco: contraste bajo.

---

## Decisiones de diseño

| Decisión | Por qué |
| --- | --- |
| Servicios mock en vez de API | Permite construir y probar la UI completa sin backend ni base |
| Estado de etiquetas en `Panel` | Una sola carga, compartida por movimientos, etiquetas y gráfico |
| Paginar movimientos en el servicio | Es el dominio que crece; el cliente no necesita la lista completa |
| Paginar etiquetas en el cliente | Son pocas y `Panel` ya necesita el catálogo completo |
| Período en `Panel`, no en `Movimientos` | Lo van a compartir Resumen y Gráfico; una sola fuente de verdad |
| Filtrar antes de paginar | Si no, la página mezcla meses y el paginador miente |
| Balance = ingreso − gasto | Ahorro y deuda no son egresos del mes; restarlos haría que ahorrar parezca gastar |
| Abrir en Resumen | Primero "¿cómo vengo?", después el detalle de movimientos |
| Saltar al mes del movimiento guardado | Evita que un movimiento "desaparezca" de la vista |
| Navegación por estado (`vista`) | Menos dependencias para cuatro secciones; el router queda para cuando haya auth |
| Borrado lógico | Conserva historial y permite deshacer más adelante |
| Montos como número y fechas ISO | Ordenar y formatear es simple; el formato es cosa de la vista |
| Sin TypeScript ni librería de estado | El proyecto es chico y se prioriza aprender los fundamentos de React |
| Tailwind en vez de CSS modules | Consistencia visual rápida y responsive sin archivos extra |

---

## Problemas conocidos y deuda técnica

Cosas que hoy funcionan a medias o que conviene arreglar antes de seguir:

**Etiquetas**

- Se pueden crear dos con el mismo nombre: el mock no valida; el backend debería tener un índice único por usuario.
- El pill "Desuso" usa fondo rojo, que se lee como error; un gris neutro sería más coherente con `activa: false`.
- `bg-yellow-400` con `text-white` tiene poco contraste.

**Movimientos**

- Al editar un movimiento cuya etiqueta está inactiva (por ejemplo los que usan la etiqueta 1004), el `<select>` no tiene esa opción: queda vacío y el formulario no deja guardar hasta elegir otra.
- `ConfirmarEliminacion` muestra la fecha cruda (`2026-09-02`) en vez de formateada, y no maneja errores: si el servicio fallara, el botón quedaría en "Eliminando...".
- `FormularioMovimiento` solo hace `console.error` si falla el guardado.
- `BotonAgregar` tiene `aria-label="Agregar movimiento"` fijo. En etiquetas sería incorrecto cuando se active.
- Después de crear o editar siempre se vuelve a la página 1; falta ir a la página del movimiento y resaltarlo.
- El selector de años está limitado a los últimos 10 (ver *Filtro mensual*).

**Resumen**

- El bloque de estado vacío está duplicado con `Movimientos`; al tercer uso conviene un `EstadoVacio` con props `mensaje` y `alIrAlMesActual`.
- Si el resumen responde antes que el catálogo de etiquetas, la tabla muestra `Etiqueta {id}` durante un instante.
- Solo desglosa gastos por etiqueta; ingresos, ahorro y deuda quedan como totales en las tarjetas.

**General**

- No hay tests, linter ni Prettier.
- No hay PropTypes ni TypeScript: los contratos de props viven en la cabeza y en este README.
- `recharts` está instalado y sin usar.
- Código sin uso: `desformatearFecha`, `obtenerMovimientosEliminados`, `eliminarMovimientoDefinitivo`.
- `Graficos` recibe `etiquetas` pero no lo usa.
- `Panel` repite la lógica de carga en el efecto y en `recargarEtiquetas`.
- Las funciones de formato de moneda están duplicadas en varios componentes.

---

## Próximos pasos

1. **`operacion` en Ahorro y Deuda**: `aporte`/`retiro` y `alta`/`pago`; saldos calculados, nunca guardados.
2. **Gráfico**: recharts v3, gastos por etiqueta y evolución mensual con selector de rango (3, 6 o 12 meses) sobre un `obtenerSerie({ desde, hasta })` que reutiliza el filtro.
3. **Router y auth**: mover las vistas a rutas, login y separación por usuario.
4. **API real**: reemplazar `Servicios/` por HTTP manteniendo los contratos (incluido `?mes=&anio=`).
5. **Calidad**: tests de los servicios y del filtro, ESLint/Prettier, CI.
6. **Captura por IA** (épica aparte): texto o audio de WhatsApp → borrador de movimiento, siempre con confirmación humana.

---

## Glosario

- **Etiqueta**: categoría de un movimiento (Super, Alquiler, Gym...). Puede estar activa o dada de baja.
- **Movimiento**: registro de dinero con tipo, monto, descripción, etiqueta y fecha.
- **Período**: mes y año seleccionados (`{ mes, anio }`). Es el filtro que comparten resumen, movimientos y, más adelante, gráfico.
- **Balance**: `Ingreso − Gasto` del período. No incluye Ahorro ni Deuda, que se muestran aparte.
- **Borrado lógico**: marcar un registro como eliminado/inactivo sin sacarlo de la estructura de datos.
- **Paginación de servidor**: el servicio devuelve solo la página pedida y el total de páginas.
- **Paginación de cliente**: el cliente recibe todo y corta la porción visible.
- **Componente controlado**: no guarda su propio estado; recibe valor y callback (`Tabs`, `Paginado`, inputs del formulario).
- **Valor derivado**: variable calculada en cada render a partir de props o estado, sin `useState`.
