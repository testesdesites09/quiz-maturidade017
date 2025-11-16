'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Brain,
  TrendingUp,
  Award,
  Download,
  Share2,
  FileJson,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Target,
  Calendar
} from 'lucide-react';
import { questions, QUIZ_AREAS, calculateMaturityAge, getMaturityLevel } from '@/lib/quiz-data';
import { getProgress, clearProgress, saveResult, getResults, exportAnswersJSON, QuizResult } from '@/lib/storage';
import { generatePDF } from '@/lib/mindmap';
import { ThemeToggle } from '@/components/theme-toggle';
import { PaymentModal } from '@/components/payment-modal';

export default function ResultsPage() {
  const router = useRouter();
  const [result, setResult] = useState<QuizResult | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [history, setHistory] = useState<QuizResult[]>([]);

  useEffect(() => {
    setMounted(true);
    
    // Primeiro, verificar se já existe um resultado salvo (último resultado)
    const allResults = getResults();
    if (allResults.length > 0) {
      // Pegar o último resultado
      const lastResult = allResults[allResults.length - 1];
      setResult(lastResult);
      setHistory(allResults);
      return;
    }

    // Se não existe resultado, calcular a partir do progresso
    const progress = getProgress();
    if (!progress || !progress.userName || !progress.userAge) {
      router.push('/quiz');
      return;
    }

    // Verificar se todas as perguntas foram respondidas
    const answeredCount = Object.keys(progress.answers).length;
    if (answeredCount < questions.length) {
      router.push('/quiz');
      return;
    }

    // Calcular pontuação por área
    const areaScores = {
      emocional: 0,
      social: 0,
      profissional: 0,
      decisao: 0,
      autoconsciencia: 0
    };

    let totalScore = 0;

    questions.forEach((q) => {
      const answer = progress.answers[q.id];
      if (answer) {
        areaScores[q.area] += answer;
        totalScore += answer;
      }
    });

    const maturityAge = calculateMaturityAge(totalScore, progress.userAge);

    const newResult: QuizResult = {
      id: Date.now().toString(),
      userName: progress.userName,
      userAge: progress.userAge,
      completedAt: new Date().toISOString(),
      totalScore,
      maturityAge,
      areaScores,
      answers: progress.answers
    };

    // Salvar resultado ANTES de limpar progresso
    saveResult(newResult);
    setResult(newResult);
    
    // Limpar progresso apenas após salvar resultado
    clearProgress();

    // Carregar histórico atualizado
    const updatedResults = getResults();
    setHistory(updatedResults);
  }, [router]);

  const handleDownloadPDF = async () => {
    if (!result) return;
    
    try {
      await generatePDF(result);
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert('Erro ao gerar PDF. Por favor, tente novamente.');
    }
  };

  const handleExportJSON = () => {
    if (!result) return;
    exportAnswersJSON(result);
  };

  const handleShare = async () => {
    if (!result) return;
    
    const shareText = `Descobri minha idade de maturidade: ${result.maturityAge} anos! Faça você também o Quiz de Maturidade.`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Quiz de Maturidade',
          text: shareText,
          url: window.location.origin
        });
      } catch (error) {
        console.log('Compartilhamento cancelado');
      }
    } else {
      // Fallback: copiar para clipboard
      navigator.clipboard.writeText(`${shareText} ${window.location.origin}`);
      alert('Link copiado para a área de transferência!');
    }
  };

  if (!mounted || !result) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F5F1E8] to-white dark:from-[#1A1A1A] dark:to-[#0A0A0A] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#2C5F6F] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#2C5F6F] dark:text-white">Calculando seus resultados...</p>
        </div>
      </div>
    );
  }

  const maturityLevel = getMaturityLevel(result.totalScore);
  const areas = Object.keys(result.areaScores) as Array<keyof typeof result.areaScores>;
  
  // Identificar pontos fortes e fracos
  const sortedAreas = areas.sort((a, b) => result.areaScores[b] - result.areaScores[a]);
  const strongestArea = sortedAreas[0];
  const weakestArea = sortedAreas[sortedAreas.length - 1];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F5F1E8] to-white dark:from-[#1A1A1A] dark:to-[#0A0A0A]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-[#2C2C2C]/80 backdrop-blur-lg border-b border-[#2C5F6F]/10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-[#2C5F6F] dark:text-white hover:text-[#1A3A44] dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold">Voltar ao Início</span>
          </button>
          <ThemeToggle />
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 md:py-12 max-w-6xl">
        {/* Resultado Principal */}
        <div className="bg-gradient-to-br from-[#2C5F6F] to-[#1A3A44] dark:from-[#1A3A44] dark:to-[#0A1A1A] rounded-3xl p-8 md:p-12 text-center mb-8 shadow-2xl">
          <div className="w-24 h-24 bg-white/10 backdrop-blur-lg rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Brain className="w-12 h-12 text-white" />
          </div>
          
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">
            Parabéns, {result.userName}!
          </h1>
          
          <p className="text-xl text-white/80 mb-8">
            Você completou o Quiz de Maturidade
          </p>

          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
              <p className="text-white/70 text-sm mb-2">Sua Idade Real</p>
              <p className="text-4xl font-bold text-white">{result.userAge} anos</p>
            </div>
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
              <p className="text-white/70 text-sm mb-2">Idade de Maturidade</p>
              <p className="text-4xl font-bold text-white">{result.maturityAge} anos</p>
            </div>
          </div>
        </div>

        {/* Nível de Maturidade */}
        <div className="bg-white dark:bg-[#2C2C2C] rounded-3xl p-8 md:p-10 mb-8 shadow-xl border-2 border-[#2C5F6F]/10">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-[#2C5F6F] to-[#5A7C5A] rounded-xl flex items-center justify-center">
              <Award className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className={`text-2xl font-bold ${maturityLevel.color}`}>
                {maturityLevel.level}
              </h2>
              <p className="text-sm text-[#8B7355] dark:text-gray-400">
                Pontuação: {result.totalScore}/160 ({((result.totalScore / 160) * 100).toFixed(0)}%)
              </p>
            </div>
          </div>
          
          <p className="text-[#4A4A4A] dark:text-gray-300 leading-relaxed">
            {maturityLevel.description}
          </p>
        </div>

        {/* Pontuação por Área */}
        <div className="bg-white dark:bg-[#2C2C2C] rounded-3xl p-8 md:p-10 mb-8 shadow-xl border-2 border-[#2C5F6F]/10">
          <h2 className="text-2xl font-bold text-[#2C5F6F] dark:text-white mb-6 flex items-center gap-3">
            <TrendingUp className="w-7 h-7" />
            Pontuação por Área
          </h2>

          <div className="space-y-6">
            {areas.map((area) => {
              const score = result.areaScores[area];
              const maxScore = 32; // 8 perguntas * 4 pontos
              const percentage = (score / maxScore) * 100;
              
              return (
                <div key={area}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-[#2C5F6F] dark:text-white">
                      {QUIZ_AREAS[area]}
                    </span>
                    <span className="text-sm text-[#8B7355] dark:text-gray-400">
                      {score}/{maxScore} ({percentage.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="w-full h-3 bg-[#F5F1E8] dark:bg-[#1A1A1A] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${
                        percentage >= 70
                          ? 'bg-gradient-to-r from-[#5A7C5A] to-[#3A5A3A]'
                          : percentage >= 50
                          ? 'bg-gradient-to-r from-[#2C5F6F] to-[#1A3A44]'
                          : 'bg-gradient-to-r from-[#8B7355] to-[#6B5335]'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pontos Fortes e Fracos */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Pontos Fortes */}
          <div className="bg-gradient-to-br from-[#5A7C5A]/10 to-[#5A7C5A]/5 dark:from-[#5A7C5A]/20 dark:to-[#5A7C5A]/10 rounded-3xl p-8 border-2 border-[#5A7C5A]/20">
            <div className="flex items-center gap-3 mb-6">
              <CheckCircle className="w-8 h-8 text-[#5A7C5A]" />
              <h3 className="text-xl font-bold text-[#2C5F6F] dark:text-white">
                Área Forte
              </h3>
            </div>
            <p className="text-2xl font-bold text-[#5A7C5A] mb-3">
              {QUIZ_AREAS[strongestArea]}
            </p>
            <p className="text-[#4A4A4A] dark:text-gray-400 mb-4">
              Pontuação: {result.areaScores[strongestArea]}/32 ({((result.areaScores[strongestArea] / 32) * 100).toFixed(0)}%)
            </p>
            <p className="text-sm text-[#4A4A4A] dark:text-gray-400">
              Esta é sua área de maior destaque. Continue desenvolvendo e use como referência para as demais áreas.
            </p>
          </div>

          {/* Pontos Fracos */}
          <div className="bg-gradient-to-br from-[#8B7355]/10 to-[#8B7355]/5 dark:from-[#8B7355]/20 dark:to-[#8B7355]/10 rounded-3xl p-8 border-2 border-[#8B7355]/20">
            <div className="flex items-center gap-3 mb-6">
              <AlertCircle className="w-8 h-8 text-[#8B7355]" />
              <h3 className="text-xl font-bold text-[#2C5F6F] dark:text-white">
                Área para Desenvolver
              </h3>
            </div>
            <p className="text-2xl font-bold text-[#8B7355] mb-3">
              {QUIZ_AREAS[weakestArea]}
            </p>
            <p className="text-[#4A4A4A] dark:text-gray-400 mb-4">
              Pontuação: {result.areaScores[weakestArea]}/32 ({((result.areaScores[weakestArea] / 32) * 100).toFixed(0)}%)
            </p>
            <p className="text-sm text-[#4A4A4A] dark:text-gray-400">
              Esta área tem grande potencial de crescimento. Foque nela nos próximos 30 dias para resultados significativos.
            </p>
          </div>
        </div>

        {/* Plano de Ação */}
        <div className="bg-white dark:bg-[#2C2C2C] rounded-3xl p-8 md:p-10 mb-8 shadow-xl border-2 border-[#2C5F6F]/10">
          <h2 className="text-2xl font-bold text-[#2C5F6F] dark:text-white mb-6 flex items-center gap-3">
            <Target className="w-7 h-7" />
            Plano de Ação - 30 Dias
          </h2>

          <div className="bg-[#F5F1E8] dark:bg-[#1A1A1A] rounded-2xl p-6 mb-6">
            <h3 className="font-bold text-[#2C5F6F] dark:text-white mb-4">
              Foco: {QUIZ_AREAS[weakestArea]}
            </h3>
            <div className="space-y-3">
              {[
                'Pratique diariamente exercícios específicos desta área',
                'Busque feedback de pessoas próximas sobre seu progresso',
                'Leia pelo menos um artigo ou livro relacionado ao tema',
                'Estabeleça metas semanais mensuráveis de melhoria'
              ].map((action, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#5A7C5A] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-white text-xs font-bold">{index + 1}</span>
                  </div>
                  <p className="text-[#4A4A4A] dark:text-gray-400">{action}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-sm text-[#8B7355] dark:text-gray-400 italic">
            💡 Dica: Refaça o quiz em 30 dias para acompanhar sua evolução!
          </p>
        </div>

        {/* Histórico de Evolução */}
        {history.length > 1 && (
          <div className="bg-white dark:bg-[#2C2C2C] rounded-3xl p-8 md:p-10 mb-8 shadow-xl border-2 border-[#2C5F6F]/10">
            <h2 className="text-2xl font-bold text-[#2C5F6F] dark:text-white mb-6 flex items-center gap-3">
              <Calendar className="w-7 h-7" />
              Histórico de Evolução
            </h2>

            <div className="space-y-4">
              {history.slice(-5).reverse().map((h, index) => {
                const prevResult = index < history.length - 1 ? history[history.length - index - 2] : null;
                const diff = prevResult ? h.maturityAge - prevResult.maturityAge : 0;
                
                return (
                  <div key={h.id} className="flex items-center justify-between p-4 bg-[#F5F1E8] dark:bg-[#1A1A1A] rounded-xl">
                    <div>
                      <p className="font-semibold text-[#2C5F6F] dark:text-white">
                        {new Date(h.completedAt).toLocaleDateString('pt-BR')}
                      </p>
                      <p className="text-sm text-[#8B7355] dark:text-gray-400">
                        Pontuação: {h.totalScore}/160
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-[#2C5F6F] dark:text-white">
                        {h.maturityAge} anos
                      </p>
                      {prevResult && diff !== 0 && (
                        <p className={`text-sm ${
                          diff > 0 ? 'text-[#5A7C5A]' : 'text-[#8B7355]'
                        }`}>
                          {diff > 0 ? '↑' : '↓'} {Math.abs(diff)} anos
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Ações */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <button
            onClick={() => setShowPaymentModal(true)}
            className="flex items-center justify-center gap-3 p-4 bg-[#2C5F6F] hover:bg-[#1A3A44] text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-xl hover:scale-105"
          >
            <Download className="w-5 h-5" />
            Baixar PDF Completo
          </button>

          <button
            onClick={handleShare}
            className="flex items-center justify-center gap-3 p-4 bg-[#5A7C5A] hover:bg-[#3A5A3A] text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-xl hover:scale-105"
          >
            <Share2 className="w-5 h-5" />
            Compartilhar
          </button>

          <button
            onClick={handleExportJSON}
            className="flex items-center justify-center gap-3 p-4 bg-[#8B7355] hover:bg-[#6B5335] text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-xl hover:scale-105"
          >
            <FileJson className="w-5 h-5" />
            Exportar JSON
          </button>

          <button
            onClick={() => {
              clearProgress();
              router.push('/quiz');
            }}
            className="flex items-center justify-center gap-3 p-4 bg-white dark:bg-[#1A1A1A] border-2 border-[#2C5F6F] text-[#2C5F6F] dark:text-white font-semibold rounded-xl hover:bg-[#F5F1E8] dark:hover:bg-[#2C2C2C] transition-all"
          >
            <Brain className="w-5 h-5" />
            Refazer Quiz
          </button>
        </div>

        {/* CTA Final */}
        <div className="bg-gradient-to-br from-[#2C5F6F] to-[#1A3A44] dark:from-[#1A3A44] dark:to-[#0A1A1A] rounded-3xl p-8 md:p-10 text-center">
          <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">
            Continue Sua Jornada de Desenvolvimento
          </h3>
          <p className="text-white/80 mb-6 max-w-2xl mx-auto">
            Compartilhe seus resultados com amigos e convide-os a descobrir sua maturidade também!
          </p>
          <button
            onClick={handleShare}
            className="px-8 py-4 bg-white hover:bg-gray-100 text-[#2C5F6F] font-bold rounded-xl transition-all shadow-xl hover:scale-105"
          >
            Compartilhar Agora
          </button>
        </div>
      </div>

      {/* Modal de Pagamento */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onPaymentComplete={() => {
          setShowPaymentModal(false);
          handleDownloadPDF();
        }}
      />
    </div>
  );
}
