import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background" data-testid="landing-page">
      {/* Header */}
      <header className="gradient-primary text-white py-12 shadow-lg">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-4" data-testid="landing-title">
            IAM — Mon cher journal
          </h1>
          <p className="text-xl text-white/90 mb-8" data-testid="landing-subtitle">
            Votre journal personnel avec reconnaissance vocale et analyse d'humeur
          </p>
          <Button
            onClick={handleLogin}
            size="lg"
            className="bg-white text-primary hover:bg-white/90 font-semibold px-8 py-3"
            data-testid="button-login"
          >
            🔑 Se connecter pour commencer
          </Button>
        </div>
      </header>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12" data-testid="features-title">
          ✨ Fonctionnalités
        </h2>
        
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <Card className="text-center" data-testid="feature-voice">
            <CardContent className="p-6">
              <div className="text-4xl mb-4">🎤</div>
              <h3 className="text-xl font-semibold mb-2">Dictée vocale</h3>
              <p className="text-muted-foreground">
                Utilisez votre voix pour écrire vos entrées de journal en français
              </p>
            </CardContent>
          </Card>

          <Card className="text-center" data-testid="feature-mood">
            <CardContent className="p-6">
              <div className="text-4xl mb-4">😊</div>
              <h3 className="text-xl font-semibold mb-2">Suivi d'humeur</h3>
              <p className="text-muted-foreground">
                Suivez votre humeur quotidienne avec une échelle de 1 à 10
              </p>
            </CardContent>
          </Card>

          <Card className="text-center" data-testid="feature-analytics">
            <CardContent className="p-6">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-semibold mb-2">Analytics</h3>
              <p className="text-muted-foreground">
                Visualisez vos tendances et exportez vos données
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-muted py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12" data-testid="how-it-works-title">
            🚀 Comment ça marche
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center" data-testid="step-1">
              <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="text-lg font-semibold mb-2">Connectez-vous</h3>
              <p className="text-muted-foreground">
                Utilisez votre compte Replit pour accéder à votre journal personnel
              </p>
            </div>

            <div className="text-center" data-testid="step-2">
              <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="text-lg font-semibold mb-2">Enregistrez</h3>
              <p className="text-muted-foreground">
                Parlez ou tapez vos pensées et définissez votre humeur
              </p>
            </div>

            <div className="text-center" data-testid="step-3">
              <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="text-lg font-semibold mb-2">Analysez</h3>
              <p className="text-muted-foreground">
                Visualisez vos patterns et exportez vos données
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4" data-testid="cta-title">
            Prêt à commencer votre voyage de journaling ?
          </h2>
          <p className="text-xl text-muted-foreground mb-8" data-testid="cta-description">
            Rejoignez des milliers d'utilisateurs qui suivent leur bien-être quotidien
          </p>
          <Button
            onClick={handleLogin}
            size="lg"
            className="gradient-primary px-8 py-3 hover:opacity-90 font-semibold"
            data-testid="button-cta-login"
          >
            🌟 Commencer maintenant - C'est gratuit !
          </Button>
        </div>
      </div>
    </div>
  );
}