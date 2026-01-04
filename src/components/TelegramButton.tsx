import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TelegramButton() {
  const telegramUrl = "https://t.me/invertlg_support"; // Reemplaza con tu URL real

  return (
    <a
      href={telegramUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-40 group"
    >
      <Button
        size="lg"
        className="rounded-full w-14 h-14 p-0 bg-accent hover:bg-accent/90 shadow-lg hover:shadow-xl transition-all duration-300 group-hover:scale-110"
      >
        <MessageCircle className="w-6 h-6" />
      </Button>
      <div className="absolute bottom-16 right-0 bg-background border border-border rounded-lg p-3 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap">
        <p className="text-sm font-semibold">¿Necesitas ayuda?</p>
        <p className="text-xs text-muted-foreground">Contáctanos en Telegram</p>
      </div>
    </a>
  );
}
