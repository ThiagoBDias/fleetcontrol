
import { useState, type FormEvent } from 'react'
import {
  cancelarViagem,
  type ViagemApi
} from '../services/viagens'
import './CancelarViagemForm.css'

type Props = {
  viagem: ViagemApi
  token: string
  onFechar: () => void
  onCancelada: (viagem: ViagemApi) => void
  onSessaoExpirada: () => void
}

export default function CancelarViagemForm({
  viagem,
  token,
  onFechar,
  onCancelada,
  onSessaoExpirada
}: Props) {
  const [justificativa, setJustificativa] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')

  async function confirmar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (enviando) return

    const motivo = justificativa.trim()

    if (motivo.length < 10 || motivo.length > 1000) {
      setErro('Informe uma justificativa entre 10 e 1000 caracteres.')
      return
    }

    setEnviando(true)
    setErro('')

    try {
      const atualizada = await cancelarViagem(
        token,
        viagem.id,
        { justificativa: motivo }
      )

      onCancelada(atualizada)
    } catch (error) {
      const mensagem = error instanceof Error
        ? error.message
        : 'Não foi possível cancelar a viagem.'

      if (mensagem.includes('Sessão expirada')) {
        onSessaoExpirada()
        return
      }

      setErro(mensagem)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="fc-cancelar-overlay">
      <section
        className="fc-cancelar-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="fc-cancelar-titulo"
      >
        <h2 id="fc-cancelar-titulo">
          Cancelar viagem #{viagem.id}
        </h2>

        <p>
          Esta operação será registrada na auditoria.
          A viagem permanecerá no banco com status CANCELADA.
        </p>

        <form onSubmit={confirmar}>
          <label htmlFor="fc-justificativa">
            Justificativa do cancelamento
          </label>

          <textarea
            id="fc-justificativa"
            value={justificativa}
            onChange={e => setJustificativa(e.target.value)}
            minLength={10}
            maxLength={1000}
            rows={4}
            required
            disabled={enviando}
            placeholder="Descreva o motivo do cancelamento..."
          />

          <small>{justificativa.trim().length}/1000 caracteres</small>

          {erro && <p role="alert" className="fc-cancelar-erro">{erro}</p>}

          <div className="fc-cancelar-botoes">
            <button
              type="button"
              onClick={onFechar}
              disabled={enviando}
            >
              Voltar
            </button>

            <button
              type="submit"
              className="fc-cancelar-confirmar"
              disabled={enviando}
            >
              {enviando ? 'Cancelando...' : 'Confirmar cancelamento'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
