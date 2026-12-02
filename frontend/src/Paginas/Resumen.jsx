import { useEffect, useState } from 'react'

import { obtenerResumen } from '../Servicios/movimientos'
import { TIPOS_MOVIMIENTO } from '../Constantes/estilos'
import { nombreMes } from '../Constantes/fechas'
import { periodoActual } from '../Utils/fechas'

const formatoMoneda = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
})

const formatoPorcentaje = new Intl.NumberFormat('es-AR', {
    maximumFractionDigits: 1,
})

const TARJETAS = ['Ingreso', 'Gasto', 'Ahorro', 'Deuda']

function Resumen({ etiquetas, mes, anio, alCambiarPeriodo }) {
    const [resumen, setResumen] = useState(null)
    const [error, setError] = useState(null)

    useEffect(() => {
        let cancelado = false

        setResumen(null)
        setError(null)

        async function cargar() {
            try {
                const datos = await obtenerResumen({ mes, anio })
                if (!cancelado) setResumen(datos)
            } catch (e) {
                if (!cancelado) setError(e)
            }
        }
        cargar()
        return () => { cancelado = true }
    }, [mes, anio])

    if (error) {
        return (
            <p className="text-sm text-red-600">
                No se pudo obtener el resumen.
            </p>
        )
    }

    if (resumen === null) {
        return <p className="text-sm text-ink/60">Cargando resumen...</p>
    }

    const actual = periodoActual()
    const esOtroMes = mes !== actual.mes || anio !== actual.anio

    if (resumen.cantidad === 0) {
        return (
            <div className="rounded-xl border border-dashed border-ink/15 px-6 py-10 text-center">
                <p className="text-sm text-ink/70">
                    No hay movimientos en {nombreMes(mes)} de {anio}.
                </p>

                {esOtroMes && (
                    <button
                        type="button"
                        onClick={() => alCambiarPeriodo(actual)}
                        className="mt-3 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
                    >
                        Ir al mes actual
                    </button>
                )}
            </div>
        )
    }

    const etiquetasMap = new Map(
        etiquetas.map((etiqueta) => [etiqueta.id, etiqueta])
    )

    const gastos = resumen.porEtiqueta
        .filter((etiqueta) => etiqueta.porTipo.Gasto)
        .sort((a, b) => b.porTipo.Gasto - a.porTipo.Gasto)

    const totalGastos = resumen.totales.Gasto
    const balancePositivo = resumen.balance >= 0

    return (
        <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {TARJETAS.map((tipo) => (
                    <div
                        key={tipo}
                        className="rounded-xl border border-ink/10 p-4"
                    >
                        <p className="text-xs uppercase tracking-wide text-ink/50">
                            {tipo}s
                        </p>
                        <p className={`mt-1 text-lg font-semibold tabular-nums ${TIPOS_MOVIMIENTO[tipo].claseTexto}`}>
                            {formatoMoneda.format(resumen.totales[tipo])}
                        </p>
                    </div>
                ))}
            </div>

            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 rounded-xl border border-ink/10 bg-ink/5 p-4">
                <div>
                    <p className="text-xs uppercase tracking-wide text-ink/50">
                        Balance del mes
                    </p>
                    <p className="text-xs text-ink/40">
                        Ingreso − Gasto · no incluye Ahorro ni Deuda
                    </p>
                </div>
                <p className={`text-2xl font-semibold tabular-nums ${balancePositivo ? 'text-lime-600 dark:text-lime-400' : 'text-red-700 dark:text-red-400'}`}>
                    {formatoMoneda.format(resumen.balance)}
                </p>
            </div>

            <section className="mt-6">
                <h3 className="mb-2 text-sm font-medium text-ink/70">
                    Gastos por etiqueta
                </h3>

                {gastos.length === 0 ? (
                    <p className="text-sm text-ink/60">
                        No hubo gastos en {nombreMes(mes)} de {anio}.
                    </p>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-ink/10 text-left text-xs uppercase tracking-wide text-ink/50">
                                <th className="py-2 font-medium">Etiqueta</th>
                                <th className="py-2 text-right font-medium whitespace-nowrap">Monto</th>
                                <th className="py-2 text-right font-medium whitespace-nowrap">%</th>
                            </tr>
                        </thead>
                        <tbody>
                            {gastos.map(({ etiquetaId, porTipo }) => {
                                const etiqueta = etiquetasMap.get(etiquetaId)
                                const porcentaje = (porTipo.Gasto / totalGastos) * 100

                                return (
                                    <tr key={etiquetaId} className="border-b border-ink/5">
                                        <td className="py-2">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${etiqueta?.color ?? 'bg-ink/20'}`}
                                                />
                                                <span>{etiqueta?.nombre ?? `Etiqueta ${etiquetaId}`}</span>
                                            </div>
                                        </td>
                                        <td className="py-2 text-right tabular-nums whitespace-nowrap">
                                            {formatoMoneda.format(porTipo.Gasto)}
                                        </td>
                                        <td className="py-2 text-right tabular-nums text-ink/60 whitespace-nowrap">
                                            {formatoPorcentaje.format(porcentaje)}%
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td className="py-2 font-medium">Total</td>
                                <td className="py-2 text-right font-medium tabular-nums whitespace-nowrap">
                                    {formatoMoneda.format(totalGastos)}
                                </td>
                                <td className="py-2 text-right tabular-nums text-ink/60 whitespace-nowrap">
                                    100%
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                )}
            </section>
        </>
    )
}

export default Resumen