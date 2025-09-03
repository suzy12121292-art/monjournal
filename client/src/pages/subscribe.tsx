import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const SubscribeForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin,
      },
    });

    if (error) {
      toast({
        title: "Échec du paiement",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Paiement réussi !",
        description: "Vous êtes maintenant abonné à IAM Premium !",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button type="submit" className="w-full gradient-primary" data-testid="button-subscribe">
        💳 S'abonner pour €9.99/mois
      </Button>
    </form>
  );
};

export default function Subscribe() {
  const [clientSecret, setClientSecret] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Create subscription as soon as the page loads
    apiRequest("POST", "/api/create-subscription")
      .then((res) => res.json())
      .then((data) => {
        if (data.message && data.message.includes("already has active subscription")) {
          toast({
            title: "Déjà abonné",
            description: "Vous avez déjà un abonnement actif !",
            variant: "default",
          });
          window.location.href = "/";
          return;
        }
        setClientSecret(data.clientSecret);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("Subscription creation error:", error);
        toast({
          title: "Erreur",
          description: "Impossible de créer l'abonnement. Veuillez réessayer.",
          variant: "destructive",
        });
        setIsLoading(false);
      });
  }, [toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Préparation de votre abonnement...</p>
        </div>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center text-destructive">⚠️ Erreur</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="mb-4">Impossible de préparer le paiement.</p>
            <Button onClick={() => window.location.href = "/"} data-testid="button-return-home">
              Retour à l'accueil
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="subscribe-page">
      {/* Header */}
      <header className="gradient-primary text-white py-6 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold" data-testid="subscribe-title">
              🌟 IAM Premium
            </h1>
            <Button
              onClick={() => window.location.href = "/"}
              variant="outline"
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              data-testid="button-back-home"
            >
              🏠 Retour à l'accueil
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12 max-w-2xl">
        {/* Premium Features */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-center text-2xl" data-testid="premium-features-title">
              ✨ Fonctionnalités Premium
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="text-center" data-testid="feature-statistics">
                <div className="text-4xl mb-2">📊</div>
                <h3 className="font-semibold mb-1">Statistiques avancées</h3>
                <p className="text-sm text-muted-foreground">
                  Analyses détaillées de vos humeurs et tendances
                </p>
              </div>
              
              <div className="text-center" data-testid="feature-analytics">
                <div className="text-4xl mb-2">📈</div>
                <h3 className="font-semibold mb-1">Analytics complets</h3>
                <p className="text-sm text-muted-foreground">
                  Graphiques et métriques de bien-être personnalisés
                </p>
              </div>
              
              <div className="text-center" data-testid="feature-exports">
                <div className="text-4xl mb-2">📄</div>
                <h3 className="font-semibold mb-1">Exports PDF illimités</h3>
                <p className="text-sm text-muted-foreground">
                  Sauvegardez vos journaux en format professionnel
                </p>
              </div>
              
              <div className="text-center" data-testid="feature-words">
                <div className="text-4xl mb-2">🔍</div>
                <h3 className="font-semibold mb-1">Analyse des mots-clés</h3>
                <p className="text-sm text-muted-foreground">
                  Découvrez les mots qui reviennent le plus souvent
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pricing */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-center text-xl" data-testid="pricing-title">
              💎 Seulement €9.99/mois
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-muted-foreground mb-4">
              Gardez la dictée vocale gratuite • Débloquez les fonctionnalités premium
            </p>
            <div className="text-sm text-muted-foreground">
              ✅ Annulation à tout moment<br/>
              ✅ Facturation mensuelle<br/>
              ✅ Support prioritaire
            </div>
          </CardContent>
        </Card>

        {/* Payment Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-center" data-testid="payment-form-title">
              💳 Informations de paiement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <SubscribeForm />
            </Elements>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}