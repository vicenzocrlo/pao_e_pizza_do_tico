import { Link } from 'react-router-dom'
import config from '../data/config.js'
import { categoriaPorSlug, ordemNavegacao } from '../data/cardapio.js'
import Icone from './Icone.jsx'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="rodape">
      <div className="container rodape__grade">
        <div className="rodape__marca">
          <img
            src={config.logo.src}
            width={config.logo.largura}
            height={config.logo.altura}
            alt=""
            loading="lazy"
            className="rodape__logo"
          />
          <div>
            <p className="rodape__nome">{config.nome}</p>
            <p className="rodape__lema">
              {config.pedidos} • {config.entrega.texto}
            </p>
          </div>
        </div>

        <ul className="rodape__contatos">
          <li>
            <a href={config.whatsapp.link} target="_blank" rel="noopener noreferrer">
              <Icone nome="whatsapp" tamanho={22} />
              <span>
                {config.whatsapp.exibicao}
                <span className="sr-only"> (WhatsApp, abre em nova aba)</span>
              </span>
            </a>
          </li>
          <li>
            <a href={config.instagram.link} target="_blank" rel="noopener noreferrer">
              <Icone nome="instagram" tamanho={22} />
              <span>
                {config.instagram.usuario}
                <span className="sr-only"> (Instagram, abre em nova aba)</span>
              </span>
            </a>
          </li>
          <li>
            <span className="rodape__endereco">
              <Icone nome="mapa" tamanho={22} />
              <span>
                <span className="rodape__rotulo">Entregas a partir de: </span>
                {config.endereco}
              </span>
            </span>
          </li>
        </ul>

        <nav className="rodape__nav" aria-label="Cardápio">
          <ul>
            {ordemNavegacao.map((slug) => {
              const c = categoriaPorSlug(slug)
              return (
                <li key={slug}>
                  <Link to={c.rota}>{c.menu}</Link>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
