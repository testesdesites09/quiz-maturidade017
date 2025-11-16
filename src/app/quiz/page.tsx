'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, HelpCircle, X, PartyPopper } from 'lucide-react';
import { questions, QUIZ_AREAS } from '@/lib/quiz-data';
import { saveProgress, getProgress, clearProgress } from '@/lib/storage';
import { ThemeToggle } from '@/components/theme-toggle';
import { PaymentModal } from '@/components/payment-modal';

export default function QuizPage() {
  const router = useRouter();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [userName, setUserName] = useState('');
  const [userAge, setUserAge] = useState<number | ''>('');
  const [showIntro, setShowIntro] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [showCongrats, setShowCongrats] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Carregar progresso salvo
    const progress = getProgress();
    if (progress) {
      setCurrentQuestion(progress.currentQuestion);
      setAnswers(progress.answers);
      setUserName(progress.userName || '');
      setUserAge(progress.userAge || '');
      setShowIntro(false);
    }
  }, []);

  useEffect(() => {
    // Salvar progresso automaticamente
    if (!showIntro && userName && userAge) {
      saveProgress({
        currentQuestion,
        answers,
        startedAt: new Date().toISOString(),
        userName,
        userAge: Number(userAge)
      });
    }
  }, [currentQuestion, answers, userName, userAge, showIntro]);

  const handleStartQuiz = () => {
    if (!userName || !userAge) {
      alert('Por favor, preencha seu nome e idade para começar.');
      return;
    }
    setShowIntro(false);
  };

  const handleAnswer = (value: number) => {
    setAnswers({ ...answers, [questions[currentQuestion].id]: value });
  };

  const handleNext = () => {
    if (!answers[questions[currentQuestion].id]) {
      alert('Por favor, selecione uma resposta antes de continuar.');
      return;
    }
    
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setShowExplanation(false);
    } else {
      // Quiz completo - mostrar tela de parabéns
      setShowCongrats(true);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setShowExplanation(false);
    }
  };

  const handleShowResults = () => {
    // Abrir modal de pagamento
    setShowPaymentModal(true);
  };

  const handlePaymentComplete = () => {
    // Fechar modal e ir para resultados
    setShowPaymentModal(false);
    router.push('/results');
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const question = questions[currentQuestion];

  if (!mounted) return null;

  // Tela de parabéns após completar o quiz
  if (showCongrats) {
    return (
      <>
        <div className="min-h-screen bg-gradient-to-br from-[#F5F1E8] to-white dark:from-[#1A1A1A] dark:to-[#0A0A0A] flex items-center justify-center p-4">
          <div className="absolute top-4 right-4">
            <ThemeToggle />
          </div>
          
          <div className="bg-white dark:bg-[#2C2C2C] rounded-3xl shadow-2xl p-8 md:p-12 max-w-2xl w-full border-2 border-[#2C5F6F]/10 text-center">
            {/* Ícone de celebração */}
            <div className="w-24 h-24 bg-gradient-to-br from-[#2C5F6F] to-[#5A7C5A] rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
              <PartyPopper className="w-12 h-12 text-white" />
            </div>

            {/* Título */}
            <h1 className="text-3xl md:text-4xl font-bold text-[#2C5F6F] dark:text-white mb-4">
              Parabéns, {userName}! 🎉
            </h1>
            
            <p className="text-xl text-[#4A4A4A] dark:text-gray-400 mb-6">
              Você completou todas as 40 perguntas do quiz!
            </p>

            {/* Mensagem motivacional */}
            <div className="bg-[#F5F1E8] dark:bg-[#1A1A1A] p-6 rounded-xl border border-[#2C5F6F]/10 mb-8">
              <p className="text-lg text-[#2C5F6F] dark:text-white font-semibold mb-3">
                Está ansioso para ver seu resultado?
              </p>
              <p className="text-sm text-[#4A4A4A] dark:text-gray-400">
                Descubra sua verdadeira idade de maturidade, seus pontos fortes, áreas para desenvolver e receba um plano de ação personalizado de 30 dias!
              </p>
            </div>

            {/* Benefícios do relatório */}
            <div className="text-left mb-8 space-y-3">
              <div className="flex items-start gap-3">
                <span className="text-[#5A7C5A] text-xl mt-0.5">✓</span>
                <div>
                  <p className="font-semibold text-[#2C5F6F] dark:text-white">Análise Completa</p>
                  <p className="text-sm text-[#4A4A4A] dark:text-gray-400">Pontuação detalhada em 5 áreas fundamentais</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[#5A7C5A] text-xl mt-0.5">✓</span>
                <div>
                  <p className="font-semibold text-[#2C5F6F] dark:text-white">Mapa Mental Personalizado</p>
                  <p className="text-sm text-[#4A4A4A] dark:text-gray-400">Visualize sua jornada de desenvolvimento</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[#5A7C5A] text-xl mt-0.5">✓</span>
                <div>
                  <p className="font-semibold text-[#2C5F6F] dark:text-white">Plano de Ação de 30 Dias</p>
                  <p className="text-sm text-[#4A4A4A] dark:text-gray-400">Passos práticos para evoluir continuamente</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[#5A7C5A] text-xl mt-0.5">✓</span>
                <div>
                  <p className="font-semibold text-[#2C5F6F] dark:text-white">Histórico de Evolução</p>
                  <p className="text-sm text-[#4A4A4A] dark:text-gray-400">Acompanhe seu progresso ao longo do tempo</p>
                </div>
              </div>
            </div>

            {/* Botão principal */}
            <button
              onClick={handleShowResults}
              className="w-full py-5 bg-gradient-to-r from-[#2C5F6F] to-[#5A7C5A] hover:from-[#1A3A44] hover:to-[#3A5A3A] text-white text-lg font-bold rounded-xl transition-all shadow-lg hover:shadow-2xl hover:scale-105 mb-4"
            >
              Quero Ver Meu Resultado! 🚀
            </button>

            <p className="text-xs text-[#8B7355] dark:text-gray-500">
              Acesso imediato ao relatório completo
            </p>
          </div>
        </div>

        {/* Modal de Pagamento */}
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          onPaymentComplete={handlePaymentComplete}
        />
      </>
    );
  }

  // Tela de introdução
  if (showIntro) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F5F1E8] to-white dark:from-[#1A1A1A] dark:to-[#0A0A0A] flex items-center justify-center p-4">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        
        <div className="bg-white dark:bg-[#2C2C2C] rounded-3xl shadow-2xl p-8 md:p-12 max-w-2xl w-full border-2 border-[#2C5F6F]/10">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-[#2C5F6F] to-[#5A7C5A] rounded-2xl flex items-center justify-center mx-auto mb-6">
              <HelpCircle className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-[#2C5F6F] dark:text-white mb-4">
              Bem-vindo ao Quiz de Maturidade
            </h1>
            <p className="text-lg text-[#4A4A4A] dark:text-gray-400">
              Descubra sua verdadeira idade de maturidade em 40 perguntas
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-[#2C5F6F] dark:text-white mb-2">
                Seu Nome
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Digite seu nome"
                className="w-full px-4 py-3 rounded-xl border-2 border-[#2C5F6F]/20 focus:border-[#2C5F6F] outline-none bg-[#F5F1E8] dark:bg-[#1A1A1A] text-[#2C5F6F] dark:text-white transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#2C5F6F] dark:text-white mb-2">
                Sua Idade
              </label>
              <input
                type="number"
                value={userAge}
                onChange={(e) => setUserAge(e.target.value ? Number(e.target.value) : '')}
                placeholder="Digite sua idade"
                min="10"
                max="100"
                className="w-full px-4 py-3 rounded-xl border-2 border-[#2C5F6F]/20 focus:border-[#2C5F6F] outline-none bg-[#F5F1E8] dark:bg-[#1A1A1A] text-[#2C5F6F] dark:text-white transition-colors"
              />
            </div>

            <div className="bg-[#F5F1E8] dark:bg-[#1A1A1A] p-6 rounded-xl border border-[#2C5F6F]/10">
              <h3 className="font-semibold text-[#2C5F6F] dark:text-white mb-3">
                O que você vai descobrir:
              </h3>
              <ul className="space-y-2 text-sm text-[#4A4A4A] dark:text-gray-400">
                <li className="flex items-start gap-2">
                  <span className="text-[#5A7C5A] mt-0.5">✓</span>
                  <span>Sua idade de maturidade vs idade real</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#5A7C5A] mt-0.5">✓</span>
                  <span>Pontuação detalhada em 5 áreas fundamentais</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#5A7C5A] mt-0.5">✓</span>
                  <span>Seus pontos fortes e áreas para desenvolver</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#5A7C5A] mt-0.5">✓</span>
                  <span>Plano de ação personalizado de 30 dias</span>
                </li>
              </ul>
            </div>

            <button
              onClick={handleStartQuiz}
              className="w-full py-4 bg-[#2C5F6F] hover:bg-[#1A3A44] text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-xl hover:scale-105"
            >
              Começar Quiz
            </button>

            <button
              onClick={() => router.push('/')}
              className="w-full py-3 text-[#2C5F6F] dark:text-gray-400 hover:text-[#1A3A44] dark:hover:text-white transition-colors"
            >
              Voltar para o início
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Tela do quiz
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1E8] to-white dark:from-[#1A1A1A] dark:to-[#0A0A0A]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-[#2C2C2C]/80 backdrop-blur-lg border-b border-[#2C5F6F]/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm text-[#8B7355] dark:text-gray-400">
                {QUIZ_AREAS[question.area]}
              </p>
              <p className="text-xs text-[#4A4A4A] dark:text-gray-500">
                Pergunta {currentQuestion + 1} de {questions.length}
              </p>
            </div>
            <ThemeToggle />
          </div>
          
          {/* Barra de progresso */}
          <div className="w-full h-2 bg-[#F5F1E8] dark:bg-[#1A1A1A] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#2C5F6F] to-[#5A7C5A] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </header>

      {/* Conteúdo */}
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="bg-white dark:bg-[#2C2C2C] rounded-3xl shadow-2xl p-6 md:p-10 border-2 border-[#2C5F6F]/10">
          {/* Pergunta */}
          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-[#2C5F6F] dark:text-white mb-6">
              {question.question}
            </h2>

            {/* Botão de explicação */}
            <button
              onClick={() => setShowExplanation(!showExplanation)}
              className="flex items-center gap-2 text-sm text-[#8B7355] dark:text-gray-400 hover:text-[#2C5F6F] dark:hover:text-white transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              {showExplanation ? 'Ocultar explicação' : 'Ver explicação'}
            </button>

            {/* Explicação */}
            {showExplanation && (
              <div className="mt-4 p-4 bg-[#F5F1E8] dark:bg-[#1A1A1A] rounded-xl border border-[#2C5F6F]/10">
                <p className="text-sm text-[#4A4A4A] dark:text-gray-400">
                  {question.explanation}
                </p>
              </div>
            )}
          </div>

          {/* Opções de resposta */}
          <div className="space-y-3 mb-8">
            {question.options.map((option) => (
              <button
                key={option.value}
                onClick={() => handleAnswer(option.value)}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                  answers[question.id] === option.value
                    ? 'border-[#2C5F6F] bg-[#2C5F6F]/5 dark:bg-[#2C5F6F]/10 shadow-lg'
                    : 'border-[#2C5F6F]/20 hover:border-[#2C5F6F]/50 hover:bg-[#F5F1E8] dark:hover:bg-[#1A1A1A]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      answers[question.id] === option.value
                        ? 'border-[#2C5F6F] bg-[#2C5F6F]'
                        : 'border-[#2C5F6F]/30'
                    }`}
                  >
                    {answers[question.id] === option.value && (
                      <div className="w-3 h-3 bg-white rounded-full" />
                    )}
                  </div>
                  <span className="text-[#2C5F6F] dark:text-white font-medium">
                    {option.text}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Navegação */}
          <div className="flex gap-4">
            <button
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              className="flex items-center gap-2 px-6 py-3 bg-[#F5F1E8] dark:bg-[#1A1A1A] text-[#2C5F6F] dark:text-white rounded-xl hover:bg-[#E5DFD0] dark:hover:bg-[#2C2C2C] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
              Anterior
            </button>

            <button
              onClick={handleNext}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-[#2C5F6F] hover:bg-[#1A3A44] text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-xl"
            >
              {currentQuestion === questions.length - 1 ? 'Finalizar Quiz' : 'Próxima'}
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Indicador de área */}
        <div className="mt-6 text-center">
          <p className="text-sm text-[#8B7355] dark:text-gray-400">
            Você está avaliando: <span className="font-semibold text-[#2C5F6F] dark:text-white">{QUIZ_AREAS[question.area]}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
