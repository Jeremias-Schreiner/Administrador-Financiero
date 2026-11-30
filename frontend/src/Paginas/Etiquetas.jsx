import { useState } from "react"

import FilaEtiqueta from "../Componentes/FilaEtiqueta"
import FormularioEtiqueta from "../Componentes/FormularioEtiqueta"
import ConfirmarEliminacion from "../Componentes/ConfirmarEliminacion"
import Modal from "../Estructuras/Modal"
import BarraAcciones from "../Estructuras/BarraAcciones"

import { eliminarEtiqueta } from "../Servicios/etiquetas"

function Etiquetas({ etiquetas, alCambiarEtiquetas, cargando }) {
  const POR_PAGINA = 5
  const [pagina, setPagina] = useState(1)
  const [modalActivo, setModalActivo] = useState(false)

  const paginasCant = Math.ceil(etiquetas.length / POR_PAGINA)
  const paginaActual = Math.min(pagina, Math.max(1, paginasCant))
  const inicio = (paginaActual - 1) * POR_PAGINA
  const etiquetasPagina = etiquetas.slice(inicio, inicio + POR_PAGINA)
  const activas = etiquetas.filter((etiqueta) => etiqueta.activa).length
  const [etiquetaEditando, setEtiquetaEditando] = useState(null)
  const [etiquetaEliminando, setEtiquetaEliminando] = useState(null)

  if (cargando) {
    return <p className="text-sm text-ink/60">Cargando etiquetas...</p>
  }

  function abrirCreacion() {
    setEtiquetaEditando(null)
    setEtiquetaEliminando(null)
    setModalActivo(true)
  }

  function abrirEdicion(etiqueta) {
    setEtiquetaEditando(etiqueta)
    setEtiquetaEliminando(null)
    setModalActivo(true)
  }

  function abrirEliminacion(etiqueta) {
    setEtiquetaEditando(null)
    setEtiquetaEliminando(etiqueta)
    setModalActivo(true)
  }

  function cerrarModal() {
    setModalActivo(false)
    setEtiquetaEditando(null)
    setEtiquetaEliminando(null)
  }

  async function manejarGuardado() {
    const esEdicion = etiquetaEditando !== null

    cerrarModal()

    const todas = await alCambiarEtiquetas()
    if (!todas || esEdicion) return

    setPagina(Math.max(1, Math.ceil(todas.length / POR_PAGINA)))
  }

  async function confirmarEliminacion() {
    await eliminarEtiqueta(etiquetaEliminando.id)
    cerrarModal()
    await alCambiarEtiquetas()
  }

  return (
    <>
      {etiquetas.length === 0 ? (
        <p className="text-sm text-ink/60">
          Todavía no hay etiquetas. Usá el botón + para crear la primera.
        </p>
      ) : (
        <ul>
          {etiquetasPagina.map((etiqueta) => (
            <FilaEtiqueta
              key={etiqueta.id}
              etiqueta={etiqueta}
              alEditar={abrirEdicion}
              alEliminar={abrirEliminacion}
            />
          ))}
        </ul>
      )}

      {etiquetas.length > 0 && (
        <p className="mt-4 text-xs text-ink/50">
          {etiquetas.length} etiquetas · {activas} activas
        </p>
      )}

      <Modal
        titulo={
          etiquetaEliminando ? "Eliminar Etiqueta"
            : etiquetaEditando ? "Editar Etiqueta"
              : "Crear Etiqueta"
        }
        abierto={modalActivo}
        alCerrar={cerrarModal}
      >
        {etiquetaEliminando ? (
          <ConfirmarEliminacion
            mensaje={
              <>
                <p>
                  ¿Seguro que querés eliminar{" "}
                  <strong className="text-ink">"{etiquetaEliminando.nombre}"</strong>?
                </p>
                <p className="text-ink/50">
                  Dejará de estar disponible para movimientos nuevos.
                </p>
                <p>Los movimientos que ya la usan la conservan.</p>
              </>
            }
            alConfirmar={confirmarEliminacion}
            alCancelar={cerrarModal}
          />
        ) : (
          <FormularioEtiqueta
            alGuardar={manejarGuardado}
            etiquetaEditando={etiquetaEditando}
          />
        )}
      </Modal>

      <BarraAcciones
        pagina={paginaActual}
        paginasCant={paginasCant}
        setPagina={setPagina}
        alAgregar={abrirCreacion}
        ariaLabelAgregar="Agregar etiqueta"
      />
    </>
  )
}

export default Etiquetas