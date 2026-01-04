import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { Zap, TrendingUp, Users, Shield, ArrowRight, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";
import TelegramButton from "@/components/TelegramButton";

export default function Home() {
  // Agregar componente TelegramButton al layout principal
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  
  const { data: vipLevels, isLoading: levelsLoading } = trpc.vip.getLevels.useQuery();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, user, navigate]);

  const features = [
    {
      icon: Zap,
      title: "Ganancias Diarias",
      description: "Recibe ganancias automáticas cada día según tu nivel VIP"
    },
    {
      icon: TrendingUp,
      title: "Retorno Garantizado",
      description: "Capital devuelto después de 60 días + ganancias acumuladas"
    },
    {
      icon: Users,
      title: "Sistema de Referidos",
      description: "Gana 10% de las inversiones de tus referidos + 2% como super referidor"
    },
    {
      icon: Shield,
      title: "Seguro y Confiable",
      description: "Transacciones en criptomonedas con máxima seguridad"
    }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent/60 flex items-center justify-center">
              <Zap className="w-5 h-5 text-accent-foreground" />
            </div>
            <span className="font-bold text-lg">InvertLG</span>
          </div>
          <div className="flex items-center gap-4">
            {authLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isAuthenticated ? (
              <Button onClick={() => navigate("/dashboard")}>Dashboard</Button>
            ) : (
              <Button asChild>
                <a href={getLoginUrl()}>Iniciar Sesión</a>
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-b from-accent/10 to-transparent" />
        <div className="container relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <Badge className="mb-4 bg-accent/20 text-accent hover:bg-accent/30">
              Plataforma de Inversión Premium
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-accent via-foreground to-accent bg-clip-text text-transparent">
              Invierte Inteligentemente, Gana Diariamente
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Únete a nuestra comunidad de inversores VIP y recibe ganancias automáticas cada día. 
              Con niveles desde $100 hasta $5000, hay una opción perfecta para ti.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="bg-accent hover:bg-accent/90">
                <a href={getLoginUrl()}>Comenzar Ahora</a>
              </Button>
              <Button size="lg" variant="outline">
                Conocer Más
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24 bg-card/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">¿Por qué elegir InvertLG?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Ofrecemos la mejor combinación de seguridad, rentabilidad y facilidad de uso
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <Card key={idx} className="border-border/50 bg-background/50">
                  <CardHeader>
                    <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-accent" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* VIP Levels Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Niveles VIP Disponibles</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Elige el nivel que mejor se adapte a tu capacidad de inversión
            </p>
          </div>

          {levelsLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-accent" />
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {vipLevels?.map((level) => {
                const price = parseFloat(level.price.toString());
                const dailyEarnings = parseFloat(level.dailyEarnings.toString());
                const monthlyEarnings = dailyEarnings * 30;
                const totalReturn = (dailyEarnings * 60) + price;
                const roi = ((totalReturn - price) / price * 100).toFixed(1);

                return (
                  <Card 
                    key={level.id} 
                    className={`border-2 transition-all hover:shadow-lg ${
                      level.level === 3 
                        ? "border-accent bg-accent/5 relative" 
                        : "border-border/50 bg-background/50"
                    }`}
                  >
                    {level.level === 3 && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <Badge className="bg-accent text-accent-foreground">Más Popular</Badge>
                      </div>
                    )}
                    <CardHeader>
                      <CardTitle className="text-2xl">{level.name}</CardTitle>
                      <CardDescription>Inversión Premium</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {/* Price */}
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Inversión Inicial</p>
                        <p className="text-3xl font-bold text-accent">${price.toFixed(2)}</p>
                      </div>

                      {/* Daily Earnings */}
                      <div className="space-y-2 pt-4 border-t border-border">
                        <p className="text-sm text-muted-foreground">Ganancias Diarias</p>
                        <p className="text-2xl font-bold">${dailyEarnings.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">
                          ≈ ${monthlyEarnings.toFixed(2)}/mes
                        </p>
                      </div>

                      {/* Duration and ROI */}
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                        <div>
                          <p className="text-xs text-muted-foreground">Duración</p>
                          <p className="font-semibold">{level.durationDays} días</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">ROI Total</p>
                          <p className="font-semibold text-accent">{roi}%</p>
                        </div>
                      </div>

                      {/* Total Return */}
                      <div className="pt-4 border-t border-border space-y-2">
                        <p className="text-sm text-muted-foreground">Retorno Total (60 días)</p>
                        <p className="text-xl font-bold">${totalReturn.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">
                          Incluye capital + ganancias
                        </p>
                      </div>

                      {/* CTA Button */}
                      <Button 
                        className="w-full mt-6 bg-accent hover:bg-accent/90" 
                        asChild
                      >
                        <a href={getLoginUrl()}>
                          Invertir Ahora <ArrowRight className="w-4 h-4 ml-2" />
                        </a>
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-gradient-to-r from-accent/10 to-accent/5 border-t border-border">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              ¿Listo para comenzar tu viaje de inversión?
            </h2>
            <p className="text-muted-foreground mb-8">
              Únete a miles de inversores que ya están ganando con InvertLG
            </p>
            <Button size="lg" asChild className="bg-accent hover:bg-accent/90">
              <a href={getLoginUrl()}>Registrarse Ahora</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Telegram Button */}
      <TelegramButton />

      {/* Footer */}
      <footer className="border-t border-border bg-card/30 py-8">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-accent to-accent/60 flex items-center justify-center">
                <Zap className="w-4 h-4 text-accent-foreground" />
              </div>
              <span className="font-semibold">InvertLG</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 InvertLG. Todos los derechos reservados.
            </p>
            <div className="flex gap-6">
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition">
                Términos
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition">
                Privacidad
              </a>
              <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition">
                Contacto
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
