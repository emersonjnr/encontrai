import type { Metadata } from "next";

export const metadata: Metadata = { title: "Termos de Uso" };

// ⚠️ Revise este texto e preencha o contato antes de lançar.
const CONTATO = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "[seu e-mail de contato]";

export default function TermosPage() {
  return (
    <article className="space-y-4 text-[15px] leading-relaxed [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-extrabold">
      <h1 className="text-2xl font-extrabold">Termos de Uso</h1>
      <p className="text-sm text-ink-soft">Última atualização: novembro de 2026</p>
      <p>
        O encontrAI é um guia colaborativo de eventos e points da Baixada Santista. Ao usar o app, você concorda com
        estes termos.
      </p>

      <h2>Conteúdo publicado</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>Você é responsável pelas informações que publica: elas devem ser verdadeiras e atualizadas.</li>
        <li>
          É proibido publicar eventos falsos, golpes, venda de ingressos falsificados, conteúdo ilegal, ofensivo ou que
          viole direitos de terceiros (inclusive fotos sem autorização).
        </li>
        <li>
          Podemos recusar, editar ou remover qualquer conteúdo, e suspender contas que descumpram estes termos.
        </li>
      </ul>

      <h2>Informações de lotação</h2>
      <p>
        Os avisos de &quot;Como tá?&quot; são enviados por outros usuários e servem só como referência. Não garantimos
        que estejam corretos.
      </p>

      <h2>Eventos de terceiros</h2>
      <p>
        O encontrAI não organiza os eventos divulgados e não se responsabiliza por eles, por cancelamentos, preços ou
        pela venda de ingressos. Em caso de dúvida, fale com o organizador.
      </p>

      <h2>Contato</h2>
      <p>
        Dúvidas, denúncias ou pedidos de remoção: <b>{CONTATO}</b>.
      </p>
    </article>
  );
}
