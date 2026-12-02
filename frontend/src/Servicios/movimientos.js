import { esperar, generarIdMovimientos } from "./simulador"

//deberia mostrarse en el front en formato fecha dd/mm/yy
let movimientos = [
    {
        id: 1000,
        tipo: "Ingreso",
        monto: 1700000,
        descripcion: "Sueldo Mensual",
        etiquetaId: 1003,
        fecha: "2026-09-02",
        eliminado: false,
    },
    {
        id: 1001,
        tipo: "Gasto",
        monto: 5336.18,
        descripcion: "Comida + Speed",
        etiquetaId: 1000,
        fecha: "2026-09-15",
        eliminado: false,
    },
    {
        id: 1002,
        tipo: "Gasto",
        monto: 400000,
        descripcion: "Alquiler",
        etiquetaId: 1001,
        fecha: "2026-09-07",
        eliminado: false,
    },
    {
        id: 1003,
        tipo: "Deuda",
        monto: 54526.41,
        descripcion: "Deuda Mercadopago",
        etiquetaId: 1004,
        fecha: "2026-09-06",
        eliminado: false,
    },
    {
        id: 1004,
        tipo: "Ahorro",
        monto: 200000,
        descripcion: "Plazo fijo",
        etiquetaId: 1005,
        fecha: "2026-09-10",
        eliminado: false,
    },
    {
        id: 1005,
        tipo: "Gasto",
        monto: 18990,
        descripcion: "Supermercado Coto",
        etiquetaId: 1000,
        fecha: "2026-09-12",
        eliminado: false,
    },
    {
        id: 1006,
        tipo: "Gasto",
        monto: 15400,
        descripcion: "Entradas cine",
        etiquetaId: 1004,
        fecha: "2026-09-09",
        eliminado: false,
    },
    {
        id: 1007,
        tipo: "Gasto",
        monto: 9800,
        descripcion: "Gym mensual",
        etiquetaId: 1002,
        fecha: "2026-09-05",
        eliminado: false,
    },
    {
        id: 1008,
        tipo: "Ingreso",
        monto: 85000,
        descripcion: "Freelance diseño web",
        etiquetaId: 1003,
        fecha: "2026-08-31",
        eliminado: false,
    },
    {
        id: 1009,
        tipo: "Gasto",
        monto: 43200,
        descripcion: "Nafta",
        etiquetaId: 1006,
        fecha: "2026-08-29",
        eliminado: false,
    },
    {
        id: 1010,
        tipo: "Deuda",
        monto: 120000,
        descripcion: "Cuota notebook",
        etiquetaId: 1004,
        fecha: "2026-08-25",
        eliminado: false,
    },
    {
        id: 1011,
        tipo: "Gasto",
        monto: 400000,
        descripcion: "Alquiler",
        etiquetaId: 1001,
        fecha: "2026-08-07",
        eliminado: false,
    },
    {
        id: 1012,
        tipo: "Ingreso",
        monto: 1700000,
        descripcion: "Sueldo Mensual",
        etiquetaId: 1003,
        fecha: "2026-08-02",
        eliminado: false,
    },
    {
        id: 1013,
        tipo: "Gasto",
        monto: 32750.50,
        descripcion: "Mercado del mes",
        etiquetaId: 1000,
        fecha: "2026-08-19",
        eliminado: false,
    },
    {
        id: 1014,
        tipo: "Ingreso",
        monto: 1900000,
        descripcion: "Sueldo Noviembre",
        etiquetaId: 1003,
        fecha: "2026-11-02",
        eliminado: false,
    },
    {
        id: 1015,
        tipo: "Gasto",
        monto: 430000,
        descripcion: "Alquiler",
        etiquetaId: 1001,
        fecha: "2026-11-05",
        eliminado: false,
    },
    {
        id: 1016,
        tipo: "Gasto",
        monto: 52300,
        descripcion: "Supermercado",
        etiquetaId: 1000,
        fecha: "2026-11-08",
        eliminado: false,
    },
    {
        id: 1017,
        tipo: "Gasto",
        monto: 21500,
        descripcion: "Nafta",
        etiquetaId: 1006,
        fecha: "2026-11-14",
        eliminado: false,
    },
    {
        id: 1018,
        tipo: "Ahorro",
        monto: 150000,
        descripcion: "Plazo fijo",
        etiquetaId: 1005,
        fecha: "2026-11-20",
        eliminado: false,
    },
    {
        id: 1019,
        tipo: "Deuda",
        monto: 90000,
        descripcion: "Cuota notebook",
        etiquetaId: 1004,
        fecha: "2026-11-25",
        eliminado: false,
    },
        {
        id: 1020,
        tipo: "Ingreso",
        monto: 2000000,
        descripcion: "Sueldo Diciembre",
        etiquetaId: 1003,
        fecha: "2026-12-01",
        eliminado: false,
    },
    {
        id: 1021,
        tipo: "Gasto",
        monto: 450000,
        descripcion: "Alquiler",
        etiquetaId: 1001,
        fecha: "2026-12-01",
        eliminado: false,
    },
    {
        id: 1022,
        tipo: "Gasto",
        monto: 31400,
        descripcion: "Supermercado",
        etiquetaId: 1000,
        fecha: "2026-12-02",
        eliminado: false,
    }
]

function movimientosDelPeriodo(mes, anio) {
    const periodo = `${anio}-${String(mes).padStart(2, "0")}`

    return movimientos
        .filter((mov) => !mov.eliminado)
        .filter((mov) => mov.fecha.slice(0, 7) === periodo)
}

export async function obtenerMovimientos({ pagina = 1, porPagina = 5, mes, anio } = {}) {
    await esperar()

    const base = mes == null || anio == null
        ? movimientos.filter((mov) => !mov.eliminado)
        : movimientosDelPeriodo(mes, anio)

    const movimientosAux = base.sort((movA, movB) => movB.fecha.localeCompare(movA.fecha))

    const inicioPagina = (pagina - 1) * porPagina
    const paginaMovimiento = movimientosAux.slice(inicioPagina, inicioPagina + porPagina)

    return {
        movimientos: paginaMovimiento,
        paginasCant: Math.ceil(movimientosAux.length / porPagina),
        total: movimientosAux.length
    }
}

export async function crearMovimiento(movimiento) {
    await esperar()
    const movimientoNuevo = {
        id: generarIdMovimientos(),
        tipo: movimiento.tipo,
        monto: movimiento.monto,
        descripcion: movimiento.descripcion,
        etiquetaId: movimiento.etiquetaId,
        fecha: movimiento.fecha,
        eliminado: false
    }

    movimientos.push(movimientoNuevo)
    return movimientoNuevo
}

export async function editarMovimiento(id, cambios) {
    await esperar()
    const movimiento = movimientos.find((movimiento) => { return movimiento.id === id })

    if (movimiento) {
        Object.assign(movimiento, cambios)
        return movimiento
    }
    return null
}

export async function eliminarMovimiento(id) {
    await esperar()
    const movimiento = movimientos.find((movimiento) => movimiento.id === id)

    if (movimiento) {
        movimiento.eliminado = true
        return movimiento
    }
    return null
}

export async function obtenerMovimientosEliminados() {
    await esperar()
    return movimientos.filter((movimiento) => { return movimiento.eliminado })
}

export async function eliminarMovimientoDefinitivo(id) {
    await esperar()
    const movimientoEliminar = movimientos.find((movimiento) => { return movimiento.id === id })
    movimientos = movimientos.filter((movimiento) => { return movimiento.id !== id })

    if (movimientoEliminar)
        return movimientoEliminar
    return null
}

export async function obtenerResumen({ mes, anio }) {
    await esperar()

    const movimientoPeriodo = movimientosDelPeriodo(mes, anio)

    const totales = {
        Ingreso: 0,
        Gasto: 0,
        Ahorro: 0,
        Deuda: 0
    }
    const acumuladorPorEtiqueta = new Map()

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

    const porEtiqueta = [...acumuladorPorEtiqueta.entries()]
        .map(([etiquetaId, datos]) => ({ etiquetaId, ...datos }))

    return {
        cantidad: movimientoPeriodo.length,
        totales,
        balance: totales.Ingreso - totales.Gasto,
        porEtiqueta
    }
}