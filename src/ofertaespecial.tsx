import React, { useState, useEffect } from 'react';

const pulseStyles = `
  @keyframes pulse-glow {
    0%, 100% {
      box-shadow: 0 0 30px rgba(0, 255, 0, 0.5), 0 20px 60px rgba(0, 0, 0, 0.5);
      transform: scale(1);
    }
    50% {
      box-shadow: 0 0 50px rgba(0, 255, 0, 0.8), 0 20px 80px rgba(0, 0, 0, 0.6);
      transform: scale(1.02);
    }
  }
  .pulse-button {
    animation: pulse-glow 2s ease-in-out infinite;
  }
`;

export default function OfertaEspecial() {
  const [timeLeft, setTimeLeft] = useState(300);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 300));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const handleCheckoutClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    if (window.utmify) {
      window.utmify.track('InitiateCheckout');
    }

    const baseUrl = 'https://pagamento.crochedeluxo.site/iXk2wAg4InYQ2OXfJPyW';
    const checkoutUrl = new URL(baseUrl);
    const allParams = new Map<string, string>();

    const utmKeys = [
      'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
      'utm_id', 'utm_source_platform', 'utm_creative_format', 'utm_marketing_tactic',
      'src', 'sck', 'cid', 'fbclid', 'gclid', 'ttclid', 'gbraid', 'wbraid'
    ];

    let source = 'unknown';

    try {
      const utmifyData = localStorage.getItem('utms');
      if (utmifyData) {
        const parsedData = JSON.parse(utmifyData);
        utmKeys.forEach(key => {
          if (parsedData[key]) {
            allParams.set(key, parsedData[key]);
          }
        });
        source = 'localStorage (Utmify)';
      }
    } catch (error) {
      console.log('Erro ao recuperar UTMs do localStorage:', error);
    }

    const urlParams = new URLSearchParams(window.location.search);
    utmKeys.forEach(key => {
      const value = urlParams.get(key);
      if (value) {
        allParams.set(key, value);
        source = 'URL parameters';
      }
    });

    allParams.forEach((value, key) => {
      checkoutUrl.searchParams.append(key, value);
    });

    const utmSummary = Object.fromEntries(allParams);

    console.log('=== REDIRECIONANDO PARA CHECKOUT ===');
    console.log('Origem das UTMs:', source);
    console.log('UTMs sendo enviadas:', utmSummary);
    console.log('Total de parâmetros:', allParams.size);
    console.log('URL final do checkout:', checkoutUrl.toString());
    console.log('=================================');

    setTimeout(() => {
      window.location.href = checkoutUrl.toString();
    }, 300);
  };

  return (
    <div className="min-h-screen bg-black text-white font-display overflow-x-hidden" style={{ backgroundColor: '#000000' }}>
      <style>{pulseStyles}</style>
      <section className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-3xl md:text-5xl font-black text-white mb-8 leading-tight px-4">
            Meus parabéns, você ganhou um super desconto em nossa oferta especial...
          </h1>

          <div className="mb-4">
            <p className="text-xl md:text-2xl text-white font-bold mb-2">De</p>
            <span className="text-4xl md:text-6xl font-black text-red-600 relative inline-block">
              R$29,90
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-full h-1 bg-red-600 transform rotate-[-8deg]"></div>
              </div>
            </span>
          </div>

          <p className="text-2xl md:text-3xl text-white font-bold mb-6">por apenas</p>

          <div className="mb-8 flex items-center justify-center gap-3">
            <span className="text-5xl md:text-7xl font-black" style={{ color: '#00ff00' }}>
              R$14,90
            </span>
            <span className="text-4xl md:text-5xl">✅</span>
          </div>

          <p className="text-2xl md:text-3xl text-white font-bold mb-4">
            O curso + todos os bônus exclusivos 😊
          </p>

          <p className="text-lg md:text-xl text-gray-300 mb-12 leading-relaxed px-4">
            Todas as 200 receitas, vídeo aulas, bônus exclusivos, comunidade e área VIP por metade do preço.
          </p>

          <div className="max-w-2xl mx-auto mb-8">
            <div
              className="rounded-3xl p-8 md:p-12 relative"
              style={{
                background: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%)',
                boxShadow: '0 0 40px rgba(0, 255, 0, 0.3), 0 20px 60px rgba(0, 0, 0, 0.5)'
              }}
            >
              <a
                href="#"
                onClick={handleCheckoutClick}
                className="w-full px-8 py-5 rounded-2xl block transition-all duration-300 mb-6 hover:scale-105 active:scale-95 pulse-button"
                style={{
                  background: 'linear-gradient(135deg, #00d700 0%, #00aa00 100%)',
                }}
              >
                <div className="flex items-center justify-center">
                  <span className="text-white font-black uppercase tracking-wider text-lg md:text-xl">
                    SIM! QUERO O DESCONTO ESPECIAL!
                  </span>
                </div>
              </a>

              <div className="text-center">
                <p className="text-gray-800 font-black text-lg underline">
                  Apenas <span style={{ color: '#00aa00' }}>{minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}</span> minutos!
                </p>
              </div>
            </div>
          </div>

          <p className="text-lg md:text-xl text-gray-300 leading-relaxed px-4">
            Se você sair daqui, o valor volta automaticamente ao preço normal.
          </p>
        </div>
      </section>

      <footer className="w-full py-4 text-center bg-black/80 backdrop-blur-sm">
        <p className="text-gray-400">
          <span className="text-gray-500 font-bold">©</span>
          <span className="font-bold text-[#ac2cef]"> @crocheedeluxo</span>
          <span> - Todos os Direitos Reservados</span>
        </p>
      </footer>
    </div>
  );
}
