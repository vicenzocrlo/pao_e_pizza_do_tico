import config from '../data/config.js'
import { categoriaPorSlug, fotosHome, ordemNavegacao } from '../data/cardapio.js'
import Seo from '../components/Seo.jsx'
import Frame from '../components/Frame.jsx'
import Foto from '../components/Foto.jsx'
import Icone from '../components/Icone.jsx'
import CategoryCard from '../components/CategoryCard.jsx'
import HowToOrder from '../components/HowToOrder.jsx'
import WhatsAppButton from '../components/WhatsAppButton.jsx'
import './Home.css'

export default function Home() {
  return (
    <div className="home container">
      <Seo descricao={config.descricaoPadrao} />

      {/* ---------- Hero ---------- */}
      <Frame as="section" className="hero" aria-labelledby="hero-titulo">
        <div className="hero__texto">
          <img
            src={config.logo.src}
            width={config.logo.largura}
            height={config.logo.altura}
            alt={config.logo.alt}
            className="hero__logo"
          />
          <h1 id="hero-titulo" className="titulo-cardapio hero__titulo">
            {config.nome}
          </h1>
          <p className="hero__lema">
            Pães de fermentação natural, focaccias, tortanos e pizzas tipo napolitana — feitos em casa, sem pressa.
          </p>
          <ul className="hero__selos">
            <li className="hero__selo">
              <Icone nome="entrega" tamanho={18} />
              {config.entrega.texto}
            </li>
            <li className="hero__selo hero__selo--pagamento">
              <Icone nome="dinheiro" tamanho={18} />
              {config.pagamento.selo}
            </li>
          </ul>
          <div className="hero__acoes">
            <a className="hero__cta" href="#cardapio">
              Ver o cardápio
            </a>
            <WhatsAppButton />
          </div>
        </div>
        <figure className="hero__foto">
          <Foto foto={fotosHome.hero} prioridade sizes="(min-width: 900px) 520px, 100vw" />
        </figure>
      </Frame>

      {/* ---------- Categorias ---------- */}
      <section id="cardapio" className="home__secao" aria-labelledby="cardapio-titulo">
        <h2 id="cardapio-titulo" className="titulo-cardapio home__titulo-secao">
          Nosso cardápio
        </h2>
        <ul className="home__categorias">
          {ordemNavegacao.map((slug, i) => (
            <li key={slug}>
              <CategoryCard categoria={categoriaPorSlug(slug)} indice={i} />
            </li>
          ))}
        </ul>
      </section>

      <hr className="separador" />

      {/* ---------- Sobre ---------- */}
      <section className="home__sobre" aria-labelledby="sobre-titulo">
        <figure className="home__sobre-foto">
          <Foto foto={fotosHome.fornada} />
        </figure>
        <div>
          <h2 id="sobre-titulo" className="titulo-cardapio home__titulo-secao home__titulo-secao--esq">
            Feito em casa
          </h2>
          <p>
            O {config.nome} é um delivery artesanal e caseiro. Pães, focaccias e tortanos levam fermentação
            natural e saem por encomenda — o prazo depende do tempo de cada massa e a gente combina com você.
          </p>
          <p>
            As pizzas são clássicas tipo napolitana, de longa fermentação, e saem às sextas e sábados, das 18h às 22h.
          </p>
        </div>
      </section>

      <hr className="separador" />

      <HowToOrder />
    </div>
  )
}
