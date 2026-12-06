import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  criarUploadMux,
  listarAulasVideoAdmin,
  listarVideoAssetsAdmin,
  type AulaVideoAdmin,
  type EstadoVideoAsset,
  type VideoAssetAdmin,
} from '../../lib/videosMux'

const estadosAtivos: EstadoVideoAsset[] = ['creating', 'waiting', 'processing']

const nomesEstado: Record<EstadoVideoAsset, string> = {
  creating: 'A preparar upload',
  waiting: 'A aguardar envio do ficheiro',
  processing: 'A processar',
  ready: 'Pronto',
  errored: 'Falhou',
  cancelled: 'Cancelado',
}

function enviarFicheiro(url: string, file: File, aoProgredir: (percentagem: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('PUT', url)
    request.setRequestHeader('Content-Type', file.type || 'application/octet-stream')
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) aoProgredir(Math.round((event.loaded / event.total) * 100))
    }
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        aoProgredir(100)
        resolve()
      } else {
        reject(new Error(`O serviço de vídeo recusou o ficheiro (HTTP ${request.status}).`))
      }
    }
    request.onerror = () => reject(new Error('A ligação ao serviço de vídeo falhou durante o envio.'))
    request.onabort = () => reject(new Error('O envio do ficheiro foi interrompido.'))
    request.send(file)
  })
}

function mostrarEstado(asset: VideoAssetAdmin) {
  if ((asset.status === 'waiting' || asset.status === 'creating')
    && Date.parse(asset.expires_at) <= Date.now()) {
    return 'Link de upload expirado'
  }
  return nomesEstado[asset.status]
}

export default function GestaoVideos({ demonstracao }: { demonstracao: boolean }) {
  const [aulas, setAulas] = useState<AulaVideoAdmin[]>([])
  const [assets, setAssets] = useState<VideoAssetAdmin[]>([])
  const [aulaSelecionada, setAulaSelecionada] = useState('')
  const [ficheiro, setFicheiro] = useState<File | null>(null)
  const [progresso, setProgresso] = useState(0)
  const [carregando, setCarregando] = useState(!demonstracao)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')

  const carregar = useCallback(async () => {
    if (demonstracao) return

    try {
      const [novasAulas, novosAssets] = await Promise.all([
        listarAulasVideoAdmin(),
        listarVideoAssetsAdmin(),
      ])
      setAulas(novasAulas)
      setAssets(novosAssets)
      setAulaSelecionada((atual) => atual || novasAulas[0]?.id || '')
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível carregar os vídeos.')
    } finally {
      setCarregando(false)
    }
  }, [demonstracao])

  useEffect(() => {
    void carregar()
  }, [carregar])

  const temProcessamentoAtivo = assets.some((asset) =>
    estadosAtivos.includes(asset.status)
      && !((asset.status === 'waiting' || asset.status === 'creating')
        && Date.parse(asset.expires_at) <= Date.now()),
  )

  useEffect(() => {
    if (demonstracao || !temProcessamentoAtivo) return
    const intervalo = window.setInterval(() => void carregar(), 5000)
    return () => window.clearInterval(intervalo)
  }, [carregar, demonstracao, temProcessamentoAtivo])

  const assetPorAula = useMemo(
    () => {
      const porAula = new Map<string, VideoAssetAdmin>()
      for (const asset of assets) {
        if (!porAula.has(asset.lesson_id)) porAula.set(asset.lesson_id, asset)
      }
      return porAula
    },
    [assets],
  )

  const aulaAtual = aulas.find((aula) => aula.id === aulaSelecionada)
  const assetAtual = aulaAtual ? assetPorAula.get(aulaAtual.id) : undefined
  const linkExpirado = (assetAtual?.status === 'waiting' || assetAtual?.status === 'creating')
    && Date.parse(assetAtual.expires_at) <= Date.now()
  const aulaJaTemVideo = Boolean(aulaAtual?.videoProvider || aulaAtual?.videoAssetId)
  const uploadEmCurso = Boolean(assetAtual && estadosAtivos.includes(assetAtual.status) && !linkExpirado)
  const podeEnviar = Boolean(
    !demonstracao
      && !carregando
      && !enviando
      && ficheiro
      && aulaAtual
      && !aulaJaTemVideo
      && !uploadEmCurso,
  )

  async function iniciarUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!podeEnviar || !aulaAtual || !ficheiro) return

    setEnviando(true)
    setProgresso(0)
    setErro('')
    setMensagem('')

    try {
      const upload = await criarUploadMux(aulaAtual.id, crypto.randomUUID())
      await enviarFicheiro(upload.upload_url, ficheiro, setProgresso)
      setMensagem('Ficheiro enviado. Aguardando o processamento do Mux…')
      await carregar()
    } catch (error) {
      const texto = error instanceof Error ? error.message : 'O upload não foi concluído.'
      setErro(texto)
      await carregar()
    } finally {
      setEnviando(false)
    }
  }

  if (demonstracao) {
    return (
      <section className="dash-bloco">
        <h2>Gestão de vídeos</h2>
        <p>O envio de vídeos requer uma sessão administrativa real e uma ligação ao Supabase.</p>
      </section>
    )
  }

  return (
    <section className="dash-bloco">
      <h2>Gestão de vídeos</h2>
      <p className="dash-nota">Os ficheiros são enviados directamente do navegador para o Mux. O estado é actualizado pelos webhooks.</p>

      {erro && <p className="formulario-estado erro" role="alert">{erro}</p>}
      {mensagem && <p className="dash-nota" role="status">{mensagem}</p>}
      {carregando ? (
        <p role="status">A carregar aulas e estado dos vídeos…</p>
      ) : (
        <>
          {aulas.length === 0 ? (
            <p>Não existem aulas disponíveis para associar a um vídeo.</p>
          ) : (
            <form className="conta-formulario" onSubmit={(event) => void iniciarUpload(event)}>
              <label className="formulario-campo">
                <span>Aula</span>
                <select
                  value={aulaSelecionada}
                  onChange={(event) => {
                    setAulaSelecionada(event.target.value)
                    setFicheiro(null)
                    setErro('')
                    setMensagem('')
                  }}
                  disabled={enviando}
                  required
                >
                  {aulas.map((aula) => {
                    const asset = assetPorAula.get(aula.id)
                    const resumo = `${aula.productTitle} · ${aula.moduleTitle} · ${aula.title}`
                    return (
                      <option key={aula.id} value={aula.id}>
                        {asset ? `${resumo} (${mostrarEstado(asset)})` : resumo}
                      </option>
                    )
                  })}
                </select>
              </label>

              <label className="formulario-campo">
                <span>Ficheiro de vídeo</span>
                <input
                  key={aulaSelecionada}
                  type="file"
                  accept="video/*"
                  onChange={(event) => setFicheiro(event.currentTarget.files?.[0] ?? null)}
                  disabled={enviando}
                  required
                />
              </label>

              {aulaJaTemVideo && <p role="status">Esta aula já tem um vídeo associado. A substituição ainda não está disponível.</p>}
              {uploadEmCurso && assetAtual && (
                <p role="status">Estado actual: {mostrarEstado(assetAtual)}.</p>
              )}
              {enviando && (
                <div>
                  <label htmlFor="mux-upload-progress">Progresso do envio: {progresso}%</label>
                  <progress className="mux-progresso" id="mux-upload-progress" max="100" value={progresso} />
                </div>
              )}

              <button type="submit" className="botao" disabled={!podeEnviar}>
                {enviando ? 'A enviar…' : 'Enviar vídeo para o Mux'}
              </button>
            </form>
          )}

          <h3>Estado dos vídeos</h3>
          {assets.length ? (
            <ul className="mux-lista">
              {assets.map((asset) => {
                const aula = aulas.find((item) => item.id === asset.lesson_id)
                return (
                  <li key={asset.id}>
                    <strong>{aula?.title ?? 'Aula'}</strong>
                    <span>{mostrarEstado(asset)}</span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p>Ainda não existem uploads de vídeo.</p>
          )}
        </>
      )}
    </section>
  )
}
