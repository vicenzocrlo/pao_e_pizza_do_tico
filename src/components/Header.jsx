import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import config from '../data/config.js'
import { categoriaPorSlug, ordemNavegacao } from '../data/cardapio.js'
import { useCart } from '../context/CartContext.jsx'
import Icone from './Icone.jsx'
import './Header.css'

const links = [
  { rota: '/', rotulo: 'Início' },
  ...ordemNavegacao.map((slug) => {
    const c = categoriaPorSlug(slug)
    return { rota: c.rota, rotulo: c.menu }
  }),
]

export default function Header() {
  const [menuAberto, setMenuAberto] = useState(false)
  const { pathname } = useLocation()
  const { totalItens, abrir } = useCart()

  // fecha o menu ao trocar de página
  useEffect(() => setMenuAberto(false), [pathname])

  // Esc fecha o menu
  useEffect(() => {
    if (!menuAberto) return
    const aoTeclar = (e) => e.key === 'Escape' && setMenuAberto(false)
    document.addEventListener('keydown', aoTeclar)
    return () => document.removeEventListener('keydown', aoTeclar)
  }, [menuAberto])

  return (
    <header className="cabecalho">
      <div className="cabecalho__barra container">
        <Link to="/" className="cabecalho__marca">
          <img
            src={config.logo.src}
            width={config.logo.largura}
            height={config.logo.altura}
            alt=""
            className="cabecalho__logo"
          />
          <span className="cabecalho__nome">{config.nome}</span>
        </Link>

        <nav
          id="menu-principal"
          className={`cabecalho__nav ${menuAberto ? 'cabecalho__nav--aberto' : ''}`}
          aria-label="Páginas do cardápio"
        >
          <ul>
            {links.map((l) => (
              <li key={l.rota}>
                <NavLink to={l.rota} end className="cabecalho__link" onClick={() => setMenuAberto(false)}>
                  {l.rotulo}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="cabecalho__acoes">
          <button
            type="button"
            className="cabecalho__icone"
            data-abre-sacola
            onClick={abrir}
            aria-label={totalItens ? `Abrir sacola, ${totalItens} ${totalItens === 1 ? 'item' : 'itens'}` : 'Abrir sacola, vazia'}
          >
            <Icone nome="sacola" tamanho={26} />
            {totalItens > 0 && (
              <span className="cabecalho__contador" aria-hidden="true">
                {totalItens}
              </span>
            )}
          </button>
          <button
            type="button"
            className="cabecalho__icone cabecalho__hamburguer"
            aria-expanded={menuAberto}
            aria-controls="menu-principal"
            aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setMenuAberto((a) => !a)}
          >
            <Icone nome={menuAberto ? 'fechar' : 'menu'} tamanho={26} />
          </button>
        </div>
      </div>
    </header>
  )
}
