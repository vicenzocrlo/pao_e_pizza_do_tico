import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Paes from './pages/Paes.jsx'
import Focaccias from './pages/Focaccias.jsx'
import Tortanos from './pages/Tortanos.jsx'
import Pizzas from './pages/Pizzas.jsx'
import NaoEncontrada from './pages/NaoEncontrada.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="paes" element={<Paes />} />
        <Route path="focaccias" element={<Focaccias />} />
        <Route path="tortanos" element={<Tortanos />} />
        <Route path="pizzas" element={<Pizzas />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  )
}
