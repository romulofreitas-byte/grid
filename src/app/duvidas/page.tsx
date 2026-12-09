import { FaqList } from "@/components/FaqList";
import { PublicPage } from "@/components/PublicPage";
import { SectionTitle } from "@/components/SectionTitle";
import { SupportWhatsAppButton } from "@/components/SupportWhatsAppButton";

export default function DuvidasPage() {
  return (
    <PublicPage>
      <SectionTitle className="mt-4">Dúvidas</SectionTitle>
      <p className="mt-3 max-w-2xl text-pretty text-sm text-podium-gray">
        Respostas rápidas sobre o GRID. Se não estiver aqui, o atendimento no
        WhatsApp responde 24 horas.
      </p>
      <div className="mt-6">
        <FaqList />
      </div>
      <div className="mt-8 space-y-3">
        <p className="text-sm text-podium-muted">
          Não achou? Fale no WhatsApp, 24 horas.
        </p>
        <SupportWhatsAppButton pathname="/duvidas" />
      </div>
    </PublicPage>
  );
}
