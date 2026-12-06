import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import PaginaCadastro from './components/PaginaCadastro'
import PaginaCallbackAuth from './components/PaginaCallbackAuth'
import PaginaEntrar from './components/PaginaEntrar'
import PaginaMarketplace from './components/PaginaMarketplace'
import PaginaPainel from './components/painel/PaginaPainel'
import PaginaRecuperarSenha from './components/PaginaRecuperarSenha'
import './index.css'

const pagina = window.location.pathname.replace(/\/+$/, '')
const conteudo = pagina === '/entrar'
  ? <PaginaEntrar />
  : pagina === '/cadastro'
    ? <PaginaCadastro />
    : pagina === '/marketplace'
      ? <PaginaMarketplace />
      : pagina === '/recuperar-senha'
        ? <PaginaRecuperarSenha />
      : pagina === '/auth/callback'
        ? <PaginaCallbackAuth />
        : pagina === '/painel' || pagina.startsWith('/painel/')
          ? <PaginaPainel />
          : <App />

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {conteudo}
  </StrictMode>,
)
