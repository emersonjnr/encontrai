import type { Metadata } from "next";

export const metadata: Metadata = { title: "Política de Privacidade" };

// ⚠️ Revise este texto e preencha o contato antes de lançar.
const CONTATO = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "[seu e-mail de contato]";

export default function PrivacidadePage() {
  return (
    <article className="space-y-4 text-[15px] leading-relaxed [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-extrabold">
      <h1 className="text-2xl font-extrabold">Política de Privacidade</h1>
      <p className="text-sm text-ink-soft">Última atualização: novembro de 2026</p>
      <p>
        Esta política explica quais dados o encontrAI coleta e como eles são usados, de acordo com a Lei Geral de
        Proteção de Dados (Lei 13.709/2018, LGPD).
      </p>

      <h2>Que dados coletamos</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          <b>Conta:</b> nome, e-mail e foto de perfil, recebidos do Google ou informados por você ao entrar.
        </li>
        <li>
          <b>Conteúdo que você publica:</b> eventos, points sugeridos, fotos e confirmações de presença (&quot;Eu
          vou&quot;).
        </li>
        <li>
          <b>Avisos de &quot;Como tá?&quot;:</b> o nível de lotação informado, com um identificador anônimo do aparelho
          e uma versão embaralhada (hash) do endereço IP, usados só para evitar votos repetidos e abuso. Não guardamos o
          IP em si.
        </li>
        <li>
          <b>Localização:</b> só quando você toca em &quot;Perto de mim&quot; ou &quot;Estou aqui agora&quot;. Ela é
          usada no seu próprio aparelho para posicionar o mapa e não é guardada, a não ser que você a use como local de
          um evento ou point.
        </li>
      </ul>

      <h2>Para que usamos</h2>
      <p>
        Para mostrar eventos e points, permitir que você publique e confirme presença, calcular a lotação em tempo real
        e proteger a plataforma contra spam e golpes. Não vendemos seus dados.
      </p>

      <h2>O que fica público</h2>
      <p>
        Eventos e points aprovados ficam visíveis para todos. A quantidade de pessoas que confirmaram presença é
        pública, mas <b>quem</b> confirmou não é mostrado. Os avisos de lotação aparecem só de forma agregada.
      </p>

      <h2>Com quem compartilhamos</h2>
      <p>
        Usamos prestadores de serviço para hospedar o site e o banco de dados (Vercel e Supabase) e, se você escolher,
        o login do Google. Mapas são carregados do OpenStreetMap.
      </p>

      <h2>Por quanto tempo guardamos</h2>
      <p>
        Os avisos de lotação deixam de ser exibidos após 2 horas. Dados da conta ficam guardados enquanto ela existir.
      </p>

      <h2>Seus direitos</h2>
      <p>
        Você pode pedir acesso, correção ou exclusão dos seus dados e da sua conta a qualquer momento pelo e-mail{" "}
        <b>{CONTATO}</b>.
      </p>
    </article>
  );
}
