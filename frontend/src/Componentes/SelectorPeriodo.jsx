import { MESES } from "../Constantes/fechas"

const ANIOS_HACIA_ATRAS = 10
function SelectorPeriodo({ mes, anio, alCambiar }) {
    const claseCampo =
        "rounded-lg border border-ink/15 bg-surface px-2 py-1 text-sm text-ink shadow-sm " +
        "focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/30"

    const anioActual = new Date().getFullYear()
    const desde = Math.min(anioActual - ANIOS_HACIA_ATRAS, anio)
    const hasta = Math.max(anioActual, anio)

    const anios = []
    for (let a = desde; a <= hasta; a++) {
        anios.push(a)
    }

    return (
        <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
            <span className="text-sm text-ink/60">Periodo</span>
            <select
                aria-label="Mes"
                className={claseCampo}
                value={mes}
                onChange={(event) => alCambiar({ mes: Number(event.target.value), anio })}
            >
                {MESES.map((nombre, indice) => {
                    return (
                        <option key={nombre} value={indice + 1}>{nombre}</option>
                    )
                })}
            </select>

            <select
                aria-label="Año"
                className={claseCampo}
                value={anio}
                onChange={(event) => alCambiar({ mes, anio: Number(event.target.value) })}
            >
                {anios.map((a) => (
                    <option key={a} value={a}>{a}</option>
                ))}
            </select>
        </div>
    )
}

export default SelectorPeriodo