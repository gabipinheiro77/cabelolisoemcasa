import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, Play, RotateCcw } from 'lucide-react';

// Função que remove elementos flutuantes com estilos específicos
const removeFloating = () => {
  document.querySelectorAll(
    '[style*="position: fixed"][style*="bottom"][style*="z-index: 2147483647"]'
  ).forEach(el => el.remove());
};

// Executa a função imediatamente ao carregar
removeFloating();

// Observa mudanças no DOM e reaplica a função se novos elementos forem adicionados
const observer = new MutationObserver(removeFloating);
observer.observe(document.body, { childList: true, subtree: true });

interface CarouselImageSet {
  images: string[];
}

const HorizontalLoopCarousel: React.FC<CarouselImageSet> = ({ images }) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    let scrollPosition = 0;
    const scrollSpeed = 0.5;
    const singleSetWidth = images.length * (280 + 24);

    const animate = () => {
      if (!scrollContainer) return;

      scrollPosition += scrollSpeed;

      if (scrollPosition >= singleSetWidth) {
        scrollPosition = 0;
      }

      scrollContainer.scrollLeft = scrollPosition;

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [images.length]);

  const tripleImages = [...images, ...images, ...images];

  return (
    <div className="w-full overflow-hidden">
      <div
        ref={scrollContainerRef}
        className="overflow-x-hidden"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}
      >
        <div className="flex gap-6 w-max">
          {tripleImages.map((image, index) => (
            <div
              key={index}
              className="flex-shrink-0 overflow-hidden"
              style={{ width: '280px', height: '400px' }}
            >
              <img
                src={image}
                alt={`Carousel item ${(index % images.length) + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

function App() {
  const [currentModuleSlide, setCurrentModuleSlide] = useState(0);
  const [currentRecipeSlide, setCurrentRecipeSlide] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const moduleCarouselRef = useRef<HTMLDivElement>(null);
  const recipeCarouselRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLDivElement>(null);

  const moduleImages = [
    'https://i.imgur.com/Y7ATnZv.png',
    'https://i.imgur.com/OEtB91r.png',
    'https://i.imgur.com/DofXqXZ.png',
    'https://i.imgur.com/XDOTLL4.png',
    'https://i.imgur.com/QOzUerN.png',
    'https://i.imgur.com/WRnb166.png',
    'https://i.imgur.com/sTvphQR.png',
    'https://i.imgur.com/WRrhr04.png',
    'https://i.imgur.com/fi7X3RP.png',
  ];


  const recipeImages = [
    'https://i.imgur.com/ExSDJM3.jpeg',
    'https://i.imgur.com/QJpjoZl.jpeg',
    'https://i.imgur.com/6DpIHXn.jpeg',
    'https://i.imgur.com/fXZEXga.jpeg',
    'https://i.imgur.com/JiTvIaW.jpeg',
  ];

  const handleCheckoutClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    if (window.utmify) {
      window.utmify.track('InitiateCheckout');
    }

    const baseUrl = 'https://www.ggcheckout.com/checkout/v2/17JVzueN7bQt1qfh3lQV';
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

  const scrollToOffer = () => {
    const offerSection = document.getElementById('offer-section');
    if (offerSection) {
      offerSection.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }
  };

  const handlePlayVideo = () => {
    setIsVideoPlaying(true);
    setVideoEnded(false);
  };

  const handleRestartVideo = () => {
    setIsVideoPlaying(false);
    setVideoEnded(false);
    setTimeout(() => {
      setIsVideoPlaying(true);
    }, 100);
  };

  useEffect(() => {
    if (isVideoPlaying && iframeRef.current) {
      const checkVideoEnd = setInterval(() => {
        const iframe = iframeRef.current;
        if (iframe) {
          try {
            const player = iframe.contentWindow;
            if (player) {
              player.postMessage('{"event":"listening"}', '*');
            }
          } catch (e) {
          }
        }
      }, 1000);

      const handleMessage = (event: MessageEvent) => {
        if (event.origin === 'https://www.youtube.com') {
          try {
            const data = JSON.parse(event.data);
            if (data.event === 'onStateChange' && data.info === 0) {
              setVideoEnded(true);
            }
          } catch (e) {
          }
        }
      };

      window.addEventListener('message', handleMessage);

      return () => {
        clearInterval(checkVideoEnd);
        window.removeEventListener('message', handleMessage);
      };
    }
  }, [isVideoPlaying]);

  useEffect(() => {
    const moduleInterval = setInterval(() => {
      setCurrentModuleSlide((prev) => (prev + 1) % moduleImages.length);
    }, 5000);

    return () => clearInterval(moduleInterval);
  }, []);

  useEffect(() => {
    const recipeInterval = setInterval(() => {
      setCurrentRecipeSlide((prev) => (prev + 1) % recipeImages.length);
    }, 5000);

    return () => clearInterval(recipeInterval);
  }, []);

  useEffect(() => {
    const updateDate = () => {
      const today = new Date();
      const day = String(today.getDate()).padStart(2, '0');
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const year = today.getFullYear();
      const formattedDate = `${day}/${month}/${year}`;

      const dateElement = document.getElementById('current-date');
      if (dateElement) {
        dateElement.textContent = formattedDate;
      }
    };

    updateDate();
  }, []);

  return (
    <>
      <div className="min-h-screen bg-black text-white font-display overflow-x-hidden" style={{ backgroundColor: '#000000' }}>
      {/* Hero Section */}
      <section className="hero-section relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        <div className="hero-bg absolute inset-0 z-0" />

        <div className="relative z-10 w-full">
          <div className="hero-content max-w-7xl mx-auto px-6 md:px-20 lg:px-20 py-10 md:py-20 -mt-16">
            <div className="hero-text text-center md:text-left md:max-w-2xl mt-8 md:mt-12">
              <div className="text-center md:text-left mb-8 md:mb-10">
                <img
                  src="https://i.imgur.com/SCM3k0y.png"
                  alt="Guitarra"
                  className="hero-logo max-w-[180px] md:max-w-[240px] w-auto h-auto"
                  fetchpriority="high"
                  decoding="async"
                />
              </div>

              <div className="hero-title max-w-[600px] mx-auto md:mx-0 space-y-4 text-center md:text-left">
                <h1 className="text-[22px] md:text-4xl lg:text-5xl font-bold leading-tight text-white text-center md:text-left">
                  Receitas simples para deixar o cabelo mais liso, alinhado e com menos frizz em casa
                </h1>

                <div className="space-y-2">
                  <p className="hero-subtitle text-[14px] md:text-xl text-gray-300 font-bold leading-relaxed text-center md:text-left max-w-[320px] md:max-w-none mx-auto md:mx-0">
                    Receitas práticas que ajudam a alinhar os fios e melhorar a aparência do cabelo em casa, usando métodos fáceis, <span style={{ color: '#ef4444' }}>sem química agressiva</span>.
                  </p>
                </div>
              </div>

              <div className="flex justify-center md:justify-start mt-8">
                <button
                  onClick={scrollToOffer}
                  className="group relative overflow-hidden min-w-[320px] px-8 py-4 rounded-xl border border-green-300/50 transition-all duration-300 hover:border-green-300/70"
                  style={{
                    background: 'linear-gradient(145deg, rgba(6,78,59,0.92) 0%, rgba(34,197,94,0.92) 100%)',
                    boxShadow: '0 0 20px rgba(34,197,94,0.1)'
                  }}
                >
                  <div className="relative h-6 flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                      <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO ALISAR MEU CABELO</span>
                      <ArrowRight className="w-5 h-5 text-white" />
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                      <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">LISO NATURAL</span>
                      <ArrowRight className="w-5 h-5 text-white animate-pulse" />
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Segunda dobra - O que você vai receber */}
      <section className="py-20 bg-black">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black mb-8 text-white">
             O que você vai <span style={{ color: '#ef4444' }}>RECEBER:</span>
            </h2>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="p-8 bg-gradient-to-r from-gray-900/50 to-black/50 rounded-lg border transition-all duration-300" style={{ borderColor: 'rgba(239, 68, 68, 0.3)', boxShadow: '0 0 20px rgba(239, 68, 68, 0.05)' }}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">✅</span>
                    <p className="text-white font-medium">Receitas naturais para deixar o cabelo mais liso - Fórmulas práticas usando ingredientes acessíveis</p>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="text-2xl">🧠</span>
                    <p className="text-white font-medium">Método estruturado do zero - Você aprende o que usar, como usar e quando usar, evitando erros comuns</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">📖</span>
                    <p className="text-white font-medium">Acesso exclusivo ao material completo - Tudo organizado para você consultar sempre que precisar</p>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="text-2xl">💡</span>
                    <p className="text-white font-medium">Dicas extras de aplicação e cuidados - Para potencializar o efeito e manter o cabelo alinhado por mais tempo</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-12">
          <button
            onClick={scrollToOffer}
            className="group relative overflow-hidden min-w-[320px] px-8 py-4 rounded-xl border border-gray-800 transition-all duration-300 hover:border-gray-800"
            style={{
              background: 'linear-gradient(145deg, rgba(17,24,39,0.5) 0%, rgba(55,65,81,0.8) 100%)',
              boxShadow: '0 0 20px rgba(107,114,128,0.1)'
            }}
          >
            <div className="relative h-6 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO ESSE MÉTODO</span>
                <ArrowRight className="w-5 h-5 text-white" />
              </div>

              <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO ALISAR</span>
                <ArrowRight className="w-5 h-5 text-white animate-pulse" />
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Seção Vantagens das Receitas */}
      <section className="py-20 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black mb-8 text-white">
              Benefícios das <span style={{ color: '#ef4444' }}>RECEITAS</span>
            </h2>
          </div>

          {/* Layout Mobile */}
          <div className="md:hidden">
            <div className="flex justify-center mb-12">
              <img
                src="https://i.imgur.com/3SskfDK.png"
                alt="Vantagens das Receitas"
                className="w-full max-w-3xl h-auto rounded-lg"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="grid grid-cols-1 gap-8">
              <div className="bg-gray-900 rounded-xl p-8 shadow-lg border-2 border-gray-800">
                <div className="text-4xl font-black mb-4" style={{ color: '#ef4444' }}>01</div>
                <h3 className="text-xl font-bold text-white mb-4">Fórmula Suave</h3>
                <p className="text-gray-300 leading-relaxed">
                  Fórmula Suave: Contém ingredientes naturais que minimizam danos aos fios, preservando a saúde do cabelo.
                </p>
              </div>

              <div className="bg-gray-900 rounded-xl p-8 shadow-lg border-2 border-gray-800">
                <div className="text-4xl font-black mb-4" style={{ color: '#ef4444' }}>02</div>
                <h3 className="text-xl font-bold text-white mb-4">Resultado Natural</h3>
                <p className="text-gray-300 leading-relaxed">
                  Proporciona um alisamento que mantém a textura e o movimento natural do cabelo, evitando o aspecto artificial.
                </p>
              </div>

              <div className="bg-gray-900 rounded-xl p-8 shadow-lg border-2 border-gray-800">
                <div className="text-4xl font-black mb-4" style={{ color: '#ef4444' }}>03</div>
                <h3 className="text-xl font-bold text-white mb-4">Hidratação</h3>
                <p className="text-gray-300 leading-relaxed">
                  Geralmente enriquecido com óleos e extratos que hidratam e nutrem os fios durante o processo de alisamento.
                </p>
              </div>
            </div>
          </div>

          {/* Layout Desktop */}
          <div className="hidden md:flex md:gap-12 md:items-center">
            <div className="md:w-1/2 flex justify-center">
              <img
                src="https://i.imgur.com/3SskfDK.png"
                alt="Vantagens das Receitas"
                className="w-full max-w-md h-auto rounded-lg"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="md:w-1/2 space-y-8">
              <div className="bg-gray-900 rounded-xl p-8 shadow-lg border-2 border-gray-800">
                <div className="text-4xl font-black mb-4" style={{ color: '#ef4444' }}>01</div>
                <h3 className="text-xl font-bold text-white mb-4">Fórmula Suave</h3>
                <p className="text-gray-300 leading-relaxed">
                  Fórmula Suave: Contém ingredientes naturais que minimizam danos aos fios, preservando a saúde do cabelo.
                </p>
              </div>

              <div className="bg-gray-900 rounded-xl p-8 shadow-lg border-2 border-gray-800">
                <div className="text-4xl font-black mb-4" style={{ color: '#ef4444' }}>02</div>
                <h3 className="text-xl font-bold text-white mb-4">Resultado Natural</h3>
                <p className="text-gray-300 leading-relaxed">
                  Proporciona um alisamento que mantém a textura e o movimento natural do cabelo, evitando o aspecto artificial.
                </p>
              </div>

              <div className="bg-gray-900 rounded-xl p-8 shadow-lg border-2 border-gray-800">
                <div className="text-4xl font-black mb-4" style={{ color: '#ef4444' }}>03</div>
                <h3 className="text-xl font-bold text-white mb-4">Hidratação</h3>
                <p className="text-gray-300 leading-relaxed">
                  Geralmente enriquecido com óleos e extratos que hidratam e nutrem os fios durante o processo de alisamento.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-12">
          <button
            onClick={scrollToOffer}
            className="group relative overflow-hidden min-w-[320px] px-8 py-4 rounded-xl border transition-all duration-300 hover:border-gray-800"
            style={{
              background: 'linear-gradient(145deg, rgba(17,24,39,0.5) 0%, rgba(55,65,81,0.8) 100%)',
              boxShadow: '0 0 20px rgba(107,114,128,0.1)',
              borderColor: 'rgba(107,114,128,0.5)'
            }}
          >
            <div className="relative h-6 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO CABELO LISO</span>
                <ArrowRight className="w-5 h-5 text-white" />
              </div>

              <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO OS BENEFÍCIOS</span>
                <ArrowRight className="w-5 h-5 text-white animate-pulse" />
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Seção de Bônus */}
      <section className="py-20 bg-black">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black mb-8 text-white">
              <span style={{ color: '#ef4444' }}>BÔNUS</span> EXCLUSIVOS:
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="relative text-center p-6 bg-gradient-to-b from-gray-900 to-black rounded-xl border border-gray-800 transition-all duration-300 hover:transform hover:scale-105" style={{ borderColor: 'rgba(239, 68, 68, 0.3)', boxShadow: '0 0 15px rgba(239, 68, 68, 0.1)' }}>
              <div className="mb-4">
                <span className="text-2xl">🎁</span>
                <h3 style={{ color: '#ef4444' }} className="font-bold text-lg mt-2 mb-3">BÔNUS 1:</h3>
                <h4 className="text-white font-bold text-base mb-3">COMO FAZER O CABELO CRESCER MAIS RÁPIDO</h4>
                <p className="text-gray-300 text-sm mb-4">Aprenda métodos simples e acessíveis que ajudam a estimular o crescimento saudável do cabelo, melhorando a força dos fios e reduzindo a quebra no dia a dia.</p>
                <div className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold inline-block mb-2 relative">
                  <span className="relative">
                    R$29,90
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-full h-0.5 bg-red-800 transform rotate-[-8deg]"></div>
                    </div>
                  </span>
                </div>
                <p className="text-green-400 font-bold text-sm mt-2">HOJE GRÁTIS</p>
              </div>
            </div>

            <div className="relative text-center p-6 bg-gradient-to-b from-gray-900 to-black rounded-xl border border-gray-800 transition-all duration-300 hover:transform hover:scale-105" style={{ borderColor: 'rgba(239, 68, 68, 0.3)', boxShadow: '0 0 15px rgba(239, 68, 68, 0.1)' }}>
              <div className="mb-4">
                <span className="text-2xl">🎁</span>
                <h3 style={{ color: '#ef4444' }} className="font-bold text-lg mt-2 mb-3">BÔNUS 2:</h3>
                <h4 className="text-white font-bold text-base mb-3">MANUAL DO CABELO SAUDÁVEL</h4>
                <p className="text-gray-300 text-sm mb-4">Um material completo com mais de 50 receitas caseiras para cuidar do cabelo de forma natural, melhorar a aparência dos fios e manter um cabelo mais saudável no dia a dia.</p>
                <div className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold inline-block mb-2 relative">
                  <span className="relative">
                    R$29,90
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-full h-0.5 bg-red-800 transform rotate-[-8deg]"></div>
                    </div>
                  </span>
                </div>
                <p className="text-green-400 font-bold text-sm mt-2">HOJE GRÁTIS</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-12">
          <button
            onClick={scrollToOffer}
            className="group relative overflow-hidden min-w-[320px] px-8 py-4 rounded-xl border border-gray-800 transition-all duration-300 hover:border-gray-800"
            style={{
              background: 'linear-gradient(145deg, rgba(17,24,39,0.5) 0%, rgba(55,65,81,0.8) 100%)',
              boxShadow: '0 0 20px rgba(107,114,128,0.1)'
            }}
          >
            <div className="relative h-6 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO OS BÔNUS</span>
                <ArrowRight className="w-5 h-5 text-white" />
              </div>

              <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO CABELO LISO</span>
                <ArrowRight className="w-5 h-5 text-white animate-pulse" />
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Seção PERFEITO PARA VOCÊ */}
      <section className="py-20 bg-black">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black mb-8 text-white">
              <span style={{ color: '#ef4444' }}>CABELO LISO EM CASA</span> E PARA VOCÊ QUE:
            </h2>
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 flex items-start gap-4">
              <div className="flex-shrink-0">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 6L6 18M6 6L18 18" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <p className="text-white text-lg leading-relaxed pt-2">
                Tem cabelo armado, volumoso ou com frizz
              </p>
            </div>

            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 flex items-start gap-4">
              <div className="flex-shrink-0">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 6L6 18M6 6L18 18" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <p className="text-white text-lg leading-relaxed pt-2">
                Já testou progressiva, botox ou chapinha sem sucesso
              </p>
            </div>

            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 flex items-start gap-4">
              <div className="flex-shrink-0">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 6L6 18M6 6L18 18" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <p className="text-white text-lg leading-relaxed pt-2">
                Quer alinhar os fios sem química agressiva
              </p>
            </div>

            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 flex items-start gap-4">
              <div className="flex-shrink-0">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 6L6 18M6 6L18 18" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <p className="text-white text-lg leading-relaxed pt-2">
                Quer praticidade para cuidar do cabelo em casa
              </p>
            </div>

            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 flex items-start gap-4">
              <div className="flex-shrink-0">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 6L6 18M6 6L18 18" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <p className="text-white text-lg leading-relaxed pt-2">
                Quer economizar e ainda assim ver resultado
              </p>
            </div>

            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 flex items-start gap-4">
              <div className="flex-shrink-0">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 13.5 3.5 15 4.5 16.5L3 21L7.5 19.5C9 20.5 10.5 21 12 21Z" fill="#6b7280" stroke="#9ca3af" strokeWidth="1.5"/>
                </svg>
              </div>
              <p className="text-white text-lg leading-relaxed pt-2 italic">
                Vive se perguntando: "Por que meu cabelo nunca fica alinhado por muito tempo?"
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-12">
          <button
            onClick={scrollToOffer}
            className="group relative overflow-hidden min-w-[320px] px-8 py-4 rounded-xl border transition-all duration-300"
            style={{
              background: 'linear-gradient(145deg, rgba(17,24,39,0.5) 0%, rgba(55,65,81,0.8) 100%)',
              boxShadow: '0 0 20px rgba(107,114,128,0.1)',
              borderColor: 'rgba(239, 68, 68, 0.5)'
            }}
          >
            <div className="relative h-6 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO ESSAS RECEITAS</span>
                <ArrowRight className="w-5 h-5 text-white" />
              </div>

              <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO CABELO LISO</span>
                <ArrowRight className="w-5 h-5 text-white animate-pulse" />
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Seção de Depoimentos com Carrosel */}
      <section className="py-20 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black mb-8 text-white">
              Veja os <span style={{ color: '#ef4444' }}>RESULTADOS</span> de quem já <span style={{ color: '#ef4444' }}>TESTOU</span>:
            </h2>
          </div>

          <div className="w-full">
            <HorizontalLoopCarousel images={recipeImages} />
          </div>
        </div>

        <div className="flex justify-center mt-12">
          <button
            onClick={scrollToOffer}
            className="group relative overflow-hidden min-w-[320px] px-8 py-4 rounded-xl border border-white/30 transition-all duration-300 hover:border-white/50"
            style={{
              background: 'linear-gradient(145deg, rgba(13,13,13,0.92) 0%, rgba(40,40,40,0.92) 100%)',
              boxShadow: '0 0 20px rgba(255,255,255,0.1)'
            }}
          >
            <div className="relative h-6 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO SER O PRÓXIMO</span>
                <ArrowRight className="w-5 h-5 text-white" />
              </div>

              <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO CABELO LISO</span>
                <ArrowRight className="w-5 h-5 text-white animate-pulse" />
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Seção de Oferta */}
      <section id="offer-section" className="py-20 bg-black relative" style={{ zIndex: 10 }}>
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(239, 68, 68, 0.2) 0%, rgba(239, 68, 68, 0.1) 30%, rgba(0, 0, 0, 0) 60%)',
            filter: 'blur(40px)',
            zIndex: -1
          }}
        />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative" style={{ zIndex: 20 }}>
          <div className="relative max-w-lg mx-auto">
            <div
              className="absolute inset-0 -m-8 pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(239, 68, 68, 0.4) 0%, rgba(239, 68, 68, 0.2) 40%, rgba(0, 0, 0, 0) 70%)',
                filter: 'blur(40px)',
                zIndex: -1
              }}
            />

            <div
              className="rounded-lg border p-8 md:p-12 shadow-2xl"
              style={{
                background: 'radial-gradient(circle at center, #1a1a1a 0%, #0a0a0a 100%)',
                borderColor: '#292929',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.05)'
              }}
            >

              <div className="text-center">
                <div className="mb-6">
                  <img
                    src="https://i.imgur.com/SCM3k0y.png"
                    alt="GLÊ Logo"
                    className="w-24 md:w-28 h-auto mx-auto"
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <h2 className="text-3xl font-bold text-white mb-8 leading-tight">
                  Quanto vai custar<br />tudo isso?
                </h2>

                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center">
                    <span className="text-white text-sm font-normal">TODOS OS BÔNUS</span>
                    <span className="font-bold text-sm" style={{ color: '#ef4444' }}>R$ 59,80</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white text-sm font-normal">ACESSO VITALÍCIO AS RECEITAS</span>
                    <span className="font-bold text-sm" style={{ color: '#ef4444' }}>R$ 97,00</span>
                  </div>
                </div>

                <div className="mb-6">
                  <span className="text-xl text-white font-bold relative inline-block">
                    De R$ 156,80
                    <div className="absolute inset-0 flex items-center justify-center">
                     <div className="w-full h-0.5 bg-red-600 transform rotate-[-8deg]"></div>
                    </div>
                  </span>
                </div>

                <div className="mb-2">
                  <p
                    className="text-5xl md:text-6xl font-black leading-none mb-3"
                    style={{ color: '#ef4444' }}
                  >
                    TOTAL: R$14,90
                  </p>
                </div>

                <div className="mb-10">
                  <p className="text-sm text-gray-400 font-normal">Últimas vagas a esse valor</p>
                </div>

                <a
                  href="#"
                  onClick={handleCheckoutClick}
                  className="group relative overflow-hidden w-full px-8 py-4 rounded-xl border border-green-300/50 transition-all duration-300 hover:border-green-300/70 hover:scale-105 hover:shadow-2xl block"
                  style={{
                    background: 'linear-gradient(145deg, rgba(6,78,59,0.92) 0%, rgba(34,197,94,0.92) 100%)',
                    boxShadow: '0 0 20px rgba(34,197,94,0.1)'
                  }}
                >
                  <div className="relative h-6 flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                      <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO CABELO LISO</span>
                      <ArrowRight className="w-5 h-5 text-white" />
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                      <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide">QUERO ALISAR</span>
                      <ArrowRight className="w-5 h-5 text-white animate-pulse" />
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seção de Garantia */}
<section className="pt-10 pb-20 bg-black">
  <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

    {/* Selo */}
    <div className="mb-4 md:mb-6">
      <img
        src="https://i.imgur.com/SCM3k0y.png"
        alt="Selo Garantia 15 Dias"
        className="w-36 md:w-48 h-auto mx-auto"
        loading="lazy"
        decoding="async"
      />
    </div>

    {/* Título */}
    <h2 className="text-2xl md:text-3xl font-bold text-white mb-4 md:mb-6">
      Garantia incondicional de 7 dias
    </h2>

    {/* Texto */}
    <p className="text-base md:text-lg text-gray-300 leading-relaxed">
      Você pode testar todas as receitas com calma.
      Se não gostar, devolvemos <span style={{ color: '#ef4444' }}>100% do seu dinheiro</span>.
      <span style={{ color: '#ef4444' }}>Sem perguntas</span>. <span style={{ color: '#ef4444' }}>Sem complicação</span>.
    </p>

  </div>
</section>

      {/* Seção de Suporte */}
      <section
        className="relative flex items-center justify-center overflow-hidden py-48 md:py-0"
        style={{
          width: '100vw',
          height: '23.08vw',
          minHeight: '200px',
          maxHeight: '960px'
        }}
      >
        <div
          className="absolute inset-0 hidden md:block"
          style={{
            backgroundImage: 'url(https://gledigital.com/wp-content/uploads/2025/07/Design-sem-nome-48-scaled.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'top center',
            backgroundRepeat: 'no-repeat',
            opacity: 0.6,
            filter: 'blur(10px)'
          }}
        />

        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="hidden md:block">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-4 sm:mb-6">
              Mesmo assim, ainda possui dúvidas?
            </h2>

            <p className="text-sm sm:text-base md:text-lg text-white leading-relaxed mb-6 sm:mb-8 px-2">
              Fale com o nosso time de suporte pelo whatsapp
            </p>

            <div className="flex relative items-center justify-center">
              <img
                src="https://gledigital.com/wp-content/uploads/2025/07/WhatsApp.svg_.webp"
                alt="WhatsApp"
                className="absolute left-0 w-20 h-20"
                style={{ transform: 'translateX(-15px)' }}
                loading="lazy"
                decoding="async"
              />
              <a
                href="https://wa.me/5591982201066?text=Oi%2C%20tenho%20uma%20d%C3%BAvida"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative overflow-hidden inline-block w-80 px-6 py-3 rounded-xl border border-green-300/50 transition-all duration-300 hover:border-green-300/70"
                style={{
                  background: 'linear-gradient(145deg, rgba(6,78,59,0.92) 0%, rgba(34,197,94,0.92) 100%)',
                  boxShadow: '0 0 20px rgba(34,197,94,0.4)'
                }}
              >
                <div className="relative h-5 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                    <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide text-sm">TIRE SUAS DÚVIDAS</span>
                    <ArrowRight className="w-5 h-5 text-white" />
                  </div>

                  <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide text-sm">ABRIR CONVERSA</span>
                    <ArrowRight className="w-5 h-5 text-white animate-pulse" />
                  </div>
                </div>
              </a>
            </div>
          </div>

          <div className="md:hidden">
            <div className="text-center p-6 bg-gradient-to-b from-gray-900 to-black rounded-xl border border-gray-800 hover:border-green-500/50 transition-all duration-300 max-w-[320px] mx-auto">
              <h2 className="text-xl font-bold text-white mb-4">
                Mesmo assim, ainda possui dúvidas?
              </h2>

              <p className="text-sm text-gray-300 leading-relaxed mb-6">
                Fale com o nosso time de suporte pelo whatsapp
              </p>

              <div className="flex flex-col items-center gap-3">
                <a
                  href="https://wa.me/5591982201066?text=Oi%2C%20tenho%20uma%20d%C3%BAvida"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative overflow-hidden inline-block w-full px-6 py-3 rounded-xl border border-green-300/50 transition-all duration-300 hover:border-green-300/70"
                  style={{
                    background: 'linear-gradient(145deg, rgba(6,78,59,0.92) 0%, rgba(34,197,94,0.92) 100%)',
                    boxShadow: '0 0 20px rgba(34,197,94,0.1)'
                  }}
                >
                  <div className="relative h-5 flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center justify-center gap-3 group-hover:-translate-y-8 group-hover:opacity-0 transition-all duration-300">
                      <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide text-sm">TIRE SUAS DÚVIDAS</span>
                      <ArrowRight className="w-5 h-5 text-white" />
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center gap-3 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                      <span className="whitespace-nowrap text-white font-bold uppercase tracking-wide text-sm">ABRIR CONVERSA</span>
                      <ArrowRight className="w-5 h-5 text-white animate-pulse" />
                    </div>
                  </div>
                </a>
                <img
                  src="https://gledigital.com/wp-content/uploads/2025/07/WhatsApp.svg_.webp"
                  alt="WhatsApp"
                  className="w-12 h-12"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seção de Aviso */}
      <section className="py-16" style={{ background: 'linear-gradient(to bottom, #000000 0%, #0a0a0a 100%)' }}>
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-black rounded-xl p-8 md:p-10 shadow-2xl transition-all duration-500 hover:bg-gradient-to-r hover:from-red-500/20 hover:to-black">
            <div className="text-white space-y-4">
              <p className="text-base md:text-lg leading-relaxed">
                O <span style={{ color: '#ef4444' }}>método natural</span> para alisar o cabelo em casa é pouquíssimo compartilhado. Hoje, você não encontrou só uma receita — você encontrou um <span style={{ color: '#ef4444' }}>método completo</span> focado em fazer você ter <span style={{ color: '#ef4444' }}>resultados reais</span>.
              </p>

              <p className="text-base md:text-lg leading-relaxed">
                Não desperdice essa chance. É <span style={{ color: '#ef4444' }}>simples</span>, <span style={{ color: '#ef4444' }}>acessível</span> e <span style={{ color: '#ef4444' }}>funciona</span>. Basta dar o primeiro passo.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full py-4 text-center bg-black/80 backdrop-blur-sm">
        <p className="text-gray-400">
          <span className="text-gray-500 font-bold">©</span>
          <span className="font-bold text-[#ef4444]"> Cabelo Liso Em Casa</span>
          <span> - Todos os Direitos Reservados</span>
        </p>
      </footer>

      </div>
    </>
  );
}

export default App;
