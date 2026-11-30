import { useState } from "react"

function ConfirmarEliminacion({ mensaje, textoConfirmar = "Eliminar", alConfirmar, alCancelar }) {
  const [eliminando, setEliminando] = useState(false)

  const claseBotonBase =
    "w-full rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed sm:w-auto"

  async function confirmar() {
    if (eliminando) return

    try {
      setEliminando(true)
      await alConfirmar()
    } finally {
      setEliminando(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-2 text-sm text-ink/70">{mensaje}</div>

      {/* flex-col en mobile (Cancelar arriba, rojo abajo), fila en desktop */}
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          autoFocus
          disabled={eliminando}
          onClick={alCancelar}
          className={`${claseBotonBase} border border-ink/15 bg-surface text-ink/70 shadow-sm hover:bg-ink/5`}
        >
          Cancelar
        </button>

        <button
          type="button"
          disabled={eliminando}
          onClick={confirmar}
          className={`${claseBotonBase} bg-red-600 text-white shadow-sm hover:bg-red-700`}
        >
          {eliminando ? "Eliminando..." : textoConfirmar}
        </button>
      </div>
    </div>
  )
}

export default ConfirmarEliminacion