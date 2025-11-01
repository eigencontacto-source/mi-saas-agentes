import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* BARRA DE NAVEGACIÓN */}
      <nav className="border-b bg-white/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                AgentBuilder
              </span>
            </div>

            {/* Botones de la derecha */}
            <div className="flex items-center gap-4">
              <Link href="/login">
                <Button variant="ghost">Iniciar Sesión</Button>
              </Link>
              <Link href="/register">
                <Button>Empezar Gratis</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* SECCIÓN PRINCIPAL - HERO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center">
          {/* Título principal */}
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
            Crea Agentes de IA
            <span className="block bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Sin Escribir Código
            </span>
          </h1>

          {/* Subtítulo */}
          <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
            Construye, prueba y despliega agentes conversacionales con IA en
            minutos. Integra con tus herramientas favoritas y automatiza tu
            negocio.
          </p>

          {/* Botones de acción */}
          <div className="flex gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="text-lg px-8">
                Crear mi Primer Agente
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline" className="text-lg px-8">
                Ver Cómo Funciona
              </Button>
            </Link>
          </div>

          {/* Etiquetas de características */}
          <div className="mt-8 flex gap-6 justify-center text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              <span>Sin tarjeta de crédito</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              <span>Setup en 5 minutos</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              <span>750+ Integraciones</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN DE CARACTERÍSTICAS */}
      <section
        id="features"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
      >
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-slate-900 mb-4">
            Todo lo que necesitas para crear agentes increíbles
          </h2>
          <p className="text-xl text-slate-600">
            Herramientas potentes, interfaz simple
          </p>
        </div>

        {/* Grid de características */}
        <div className="grid md:grid-cols-3 gap-8">
          {/* Característica 1 */}
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">💬</span>
            </div>
            <h3 className="text-xl font-semibold mb-2">Constructor por Chat</h3>
            <p className="text-slate-600">
              Crea tu agente simplemente hablando con él. Define su
              personalidad, conocimientos y comportamiento de forma natural.
            </p>
          </Card>

          {/* Característica 2 */}
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">🔗</span>
            </div>
            <h3 className="text-xl font-semibold mb-2">
              Integraciones Ilimitadas
            </h3>
            <p className="text-slate-600">
              Conecta con Gmail, Slack, WhatsApp, HubSpot y más de 750
              herramientas. Tu agente puede trabajar donde tú trabajas.
            </p>
          </Card>

          {/* Característica 3 */}
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">⚡</span>
            </div>
            <h3 className="text-xl font-semibold mb-2">Testing Inteligente</h3>
            <p className="text-slate-600">
              Prueba tu agente en miles de conversaciones simuladas. Detecta
              problemas antes de que tus usuarios los encuentren.
            </p>
          </Card>

          {/* Característica 4 */}
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">📊</span>
            </div>
            <h3 className="text-xl font-semibold mb-2">
              Analytics en Tiempo Real
            </h3>
            <p className="text-slate-600">
              Ve cómo interactúan los usuarios con tu agente. Mejora
              continuamente con datos reales de conversaciones.
            </p>
          </Card>

          {/* Característica 5 */}
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">🚀</span>
            </div>
            <h3 className="text-xl font-semibold mb-2">Deploy Instantáneo</h3>
            <p className="text-slate-600">
              Publica tu agente en un clic. Obtén un enlace compartible o
              intégralo en tu web con un simple código.
            </p>
          </Card>

          {/* Característica 6 */}
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">🛍️</span>
            </div>
            <h3 className="text-xl font-semibold mb-2">Marketplace</h3>
            <p className="text-slate-600">
              Vende tus agentes o usa plantillas creadas por la comunidad.
              Monetiza tu creatividad.
            </p>
          </Card>
        </div>
      </section>

      {/* SECCIÓN DE LLAMADA A LA ACCIÓN */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 py-20">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-4xl font-bold text-white mb-6">
            ¿Listo para crear tu primer agente?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Únete a miles de empresas que ya están automatizando con IA
          </p>
          <Link href="/register">
            <Button size="lg" variant="secondary" className="text-lg px-8">
              Comenzar Gratis Ahora
            </Button>
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-white font-semibold mb-4">AgentBuilder</h3>
              <p className="text-sm">
                La plataforma más fácil para crear agentes de IA sin código.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Producto</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="#" className="hover:text-white">
                    Características
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    Precios
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    Integraciones
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Recursos</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="#" className="hover:text-white">
                    Documentación
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    Tutoriales
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    Blog
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Empresa</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="#" className="hover:text-white">
                    Sobre Nosotros
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    Contacto
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white">
                    Privacidad
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-sm">
            <p>© 2024 AgentBuilder. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
