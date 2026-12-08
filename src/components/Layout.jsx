import { Outlet } from 'react-router-dom'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import WhatsAppButton from './WhatsAppButton.jsx'
import CartDrawer from './CartDrawer.jsx'
import CartBar from './CartBar.jsx'
import ScrollToTop from './ScrollToTop.jsx'

export default function Layout() {
  return (
    <>
      <ScrollToTop />
      <a className="pular-conteudo" href="#conteudo">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <CartBar />
      <WhatsAppButton variante="flutuante" />
      <CartDrawer />
    </>
  )
}
