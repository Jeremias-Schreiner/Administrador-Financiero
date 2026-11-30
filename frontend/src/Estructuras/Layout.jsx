import BotonTema from '../Componentes/BotonTema'

function Layout({ titulo, children }) {
    return (
        <div className="min-h-screen bg-paper px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">
                <header className="mb-6 flex items-center justify-between gap-4">
                    <h1 className="min-w-0 text-xl font-semibold tracking-wide text-ink sm:text-2xl">
                        {titulo}
                    </h1>

                    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                        <BotonTema />
                        {/* futuro: <BotonPerfil /> cuando haya usuarios */}
                    </div>
                </header>

                {children}
            </div>
        </div>
    )
}

export default Layout