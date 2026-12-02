import { useEffect, useState } from 'react'

import Layout from '../Estructuras/Layout'
import Tabs from '../Estructuras/Tabs'

import Resumen from './Resumen'
import Movimientos from './Movimientos'
import Etiquetas from './Etiquetas'
import Graficos from './Graficos'
import SelectorPeriodo from '../Componentes/SelectorPeriodo'

import { obtenerEtiquetas, obtenerEtiquetasActivas } from '../Servicios/etiquetas'
import { periodoActual } from '../Utils/fechas'

const TITULO = 'Administrador Financiero'

const SECCIONES = [
  { id: 'resumen', texto: 'Resumen' },
  { id: 'movimientos', texto: 'Menú' },
  { id: 'etiquetas', texto: 'Etiquetas' },
  { id: 'graficos', texto: 'Gráfico' },
]

function Panel() {
  const [vista, setVista] = useState('resumen')
  const [periodo, setPeriodo] = useState(periodoActual)
  const [etiquetas, setEtiquetas] = useState([])
  const [etiquetasActivas, setEtiquetasActivas] = useState([])
  const [errorEtiquetas, setErrorEtiquetas] = useState(null)
  const [cargandoEtiquetas, setCargandoEtiquetas] = useState(true)

  useEffect(() => {
    let cancelado = false

    async function cargar() {
      try {
        const [todas, activas] = await Promise.all([
          obtenerEtiquetas(),
          obtenerEtiquetasActivas(),
        ])

        if (cancelado) return

        setEtiquetas(todas)
        setEtiquetasActivas(activas)
        setErrorEtiquetas(null)
      }
      catch (error) {
        if (!cancelado) setErrorEtiquetas(error)
      }
      finally {
        if (!cancelado) setCargandoEtiquetas(false)
      }
    }

    cargar()
    return () => { cancelado = true }
  }, [])

  // La va a usar Etiquetas después de crear/editar/desactivar
  async function recargarEtiquetas() {
    try {
      const [todas, activas] = await Promise.all([
        obtenerEtiquetas(),
        obtenerEtiquetasActivas(),
      ])

      setEtiquetas(todas)
      setEtiquetasActivas(activas)
      setErrorEtiquetas(null)
      return todas
    } catch (error) {
      setErrorEtiquetas(error)
      return null
    }
  }

  return (
    <Layout titulo={TITULO}>
      <Tabs items={SECCIONES} activa={vista} alCambiar={setVista} />
      {vista !== 'etiquetas' && (
        <SelectorPeriodo
          mes={periodo.mes}
          anio={periodo.anio}
          alCambiar={setPeriodo}
        />
      )}
      {errorEtiquetas && (
        <p className="mb-4 text-sm text-red-600">
          No se pudieron cargar las etiquetas.
        </p>
      )}

      {vista === 'resumen' && (
        <Resumen
          etiquetas={etiquetas}
          mes={periodo.mes}
          anio={periodo.anio}
          alCambiarPeriodo={setPeriodo}
        />
      )}

      {vista === 'movimientos' && (
        <Movimientos
          key={`${periodo.anio}-${periodo.mes}`}
          etiquetas={etiquetas}
          etiquetasActivas={etiquetasActivas}
          mes={periodo.mes}
          anio={periodo.anio}
          alCambiarPeriodo={setPeriodo}
        />
      )}

      {vista === 'etiquetas' && (
        <Etiquetas
          etiquetas={etiquetas}
          alCambiarEtiquetas={recargarEtiquetas}
          cargando={cargandoEtiquetas}
        />
      )}

      {vista === 'graficos' && <Graficos etiquetas={etiquetas} />}
    </Layout>
  )
}

export default Panel