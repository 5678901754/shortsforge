import React, { useState, useEffect } from 'react';
import { Sparkles, Copy, Check, ChevronRight, Zap, BookOpen, Wand2, Lock, Star, X, Plus, Trash2 } from 'lucide-react';

export default function ShortsGenerator() {
  const storage = window.storage ?? {
    async list(prefix) {
      return {
        keys: Object.keys(localStorage).filter((key) => key.startsWith(prefix)),
      };
    },
    async get(key) {
      const value = localStorage.getItem(key);
      return value === null ? null : { value };
    },
    async set(key, value) {
      localStorage.setItem(key, value);
    },
    async delete(key) {
      localStorage.removeItem(key);
    },
  };

  const [step, setStep] = useState('landing'); // landing, input, characters, result, history
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState('생활');
  const [characters, setCharacters] = useState([]);
  const [selectedChars, setSelectedChars] = useState([]);
  const [copiedId, setCopiedId] = useState(null);
  const [history, setHistory] = useState([]);
  const [isPremium, setIsPremium] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [generationsUsed, setGenerationsUsed] = useState(0);
  const [loading, setLoading] = useState(false);

  // Load data on mount
  useEffect(() => {
    loadHistory();
    loadUsage();
  }, []);

  const loadHistory = async () => {
    try {
      const result = await storage.list('history:');
      if (result?.keys) {
        const items = await Promise.all(
          result.keys.map(async (key) => {
            try {
              const r = await storage.get(key);
              return r ? JSON.parse(r.value) : null;
            } catch { return null; }
          })
        );
        setHistory(items.filter(Boolean).sort((a, b) => b.timestamp - a.timestamp));
      }
    } catch (e) { console.log('history load:', e); }
  };

  const loadUsage = async () => {
    try {
      const r = await storage.get('usage:count');
      if (r) {
        const data = JSON.parse(r.value);
        setGenerationsUsed(data.count || 0);
        setIsPremium(data.premium || false);
      }
    } catch { /* no usage yet */ }
  };

  const saveUsage = async (count, premium = isPremium) => {
    try {
      await storage.set('usage:count', JSON.stringify({ count, premium }));
    } catch (e) { console.log('save usage:', e); }
  };

  // 캐릭터 생성 로직
  const generateCharacters = () => {
    if (!topic.trim()) return;
    
    // 무료 사용자 한도 체크
    if (!isPremium && generationsUsed >= 3) {
      setShowPaywall(true);
      return;
    }

    setLoading(true);
    setTimeout(() => {
      // 카테고리별 캐릭터 풀
      const characterPool = getCharacterPool(category, topic);
      setCharacters(characterPool);
      setStep('characters');
      setLoading(false);
    }, 1200);
  };

  const getCharacterPool = (cat, topicText) => {
    // 감정 9가지
    const emotions = [
      { name: '크게 화남', voice: 'loud angry yelling voice', start: '잠깐만! 나', end: '!', tone: 'angry' },
      { name: '짜증 퉁명', voice: 'firm irritated scolding voice', start: '나', end: '.', tone: 'irritated' },
      { name: '빠른 짜증→애교', voice: 'fast sharp snappy voice switching to cute baby voice at the end', start: '나', end: '~ 구독 눌러줘~', tone: 'snappy', isSubscribe: true },
      { name: '걱정 할머니', voice: 'sad worried crying voice', start: '나', end: '...', tone: 'worried' },
      { name: '무뚝뚝 비꼬기', voice: 'blunt deadpan sarcastic voice', start: '나', end: '.', tone: 'sarcastic' },
      { name: '흥분 리액션', voice: 'extremely excited screaming voice', start: '나', end: '!!', tone: 'excited' },
      { name: '귀여운 애교', voice: 'cute high pitched baby voice', start: '나', end: '~', tone: 'cute' },
      { name: '투덜 불평', voice: 'grumpy mumbling complaining voice', start: '나', end: '. 답답해.', tone: 'grumpy' },
    ];

    const angles = [
      'extreme low angle shot looking up',
      'top-down high angle bird\'s eye view',
      'extreme macro close-up shot',
      'dynamic dutch angle tilted shot',
      'strict side profile view',
      'top-down flat lay overhead shot',
      'unique fisheye lens first-person perspective',
      'extreme overhead close-up top-down view',
    ];

    const angleNames = ['로우앵글', '부감샷', '매크로 초접사', '더치앵글', '사이드 프로필', '오버헤드 플랫레이', '1인칭 어안', '탑다운 클로즈업'];

    // 카테고리별 캐릭터 예시
    const characterTemplates = {
      '요리': [
        { emoji: '🍳', name: '프라이팬', tip: '연기 날 때까지 5분 달궈야 육즙 안 빠짐' },
        { emoji: '🧂', name: '소금', tip: '굽기 30분 전에 뿌려야 속까지 간 배임' },
        { emoji: '🧈', name: '버터', tip: '마지막 30초에 넣어야 안 탄다' },
        { emoji: '🥩', name: '고기', tip: '실온 30분 두고 굽기' },
        { emoji: '🧄', name: '마늘', tip: '약불에 차가운 기름과 같이 시작' },
        { emoji: '🌶️', name: '후추', tip: '마지막에 뿌려야 향이 산다' },
        { emoji: '🍷', name: '와인', tip: '디글레이즈로 식당 소스 완성' },
        { emoji: '🥄', name: '국자', tip: '거품 잘 걷어야 국물 맑아짐' },
      ],
      '생활': [
        { emoji: '🧴', name: '세정제', tip: '베이킹소다랑 식초로 다 됨' },
        { emoji: '🧹', name: '빗자루', tip: '청소기 전에 먼저 쓸어야 함' },
        { emoji: '🪥', name: '칫솔', tip: '2분 닦아야 플라그 제거' },
        { emoji: '🧦', name: '양말', tip: '빨래망에 넣어야 늘어남 방지' },
        { emoji: '🛏️', name: '베개', tip: '한 달에 한 번은 햇볕에 말리기' },
        { emoji: '🪞', name: '거울', tip: '신문지로 닦으면 얼룩 없음' },
        { emoji: '💡', name: '전구', tip: 'LED로 바꾸면 전기료 80% 절약' },
        { emoji: '🪣', name: '양동이', tip: '청소할 때 이거 하나면 끝' },
      ],
      '건강': [
        { emoji: '💧', name: '물', tip: '기상 직후 한 잔이 최고' },
        { emoji: '🥬', name: '시금치', tip: '데치면 영양소 30% 손실' },
        { emoji: '🍅', name: '토마토', tip: '익혀 먹어야 항산화 4배' },
        { emoji: '🥕', name: '당근', tip: '기름과 같이 먹어야 흡수' },
        { emoji: '🥚', name: '계란', tip: '하루 2개까지는 안전' },
        { emoji: '🥑', name: '아보카도', tip: '갈색 점 있을 때가 최고' },
        { emoji: '🍌', name: '바나나', tip: '검은 점 있으면 항암 효과' },
        { emoji: '🌰', name: '견과류', tip: '하루 한 줌이면 충분' },
      ],
      '절약': [
        { emoji: '🔌', name: '멀티탭', tip: '대기전력만 월 3만원' },
        { emoji: '❄️', name: '에어컨', tip: '처음 18도 → 26도 유지' },
        { emoji: '🧊', name: '냉장고', tip: '60% 이하만 채워야 효율' },
        { emoji: '🫧', name: '세탁기', tip: '모아서 한 번에 돌리기' },
        { emoji: '🚿', name: '샤워기', tip: '절수형 헤드로 50% 절약' },
        { emoji: '💡', name: 'LED 전구', tip: '전기료 80% 절약' },
        { emoji: '🍚', name: '전기밥솥', tip: '보온 24시간 = 전기 3배' },
        { emoji: '📺', name: 'TV', tip: '안 볼 때 콘센트 빼기' },
      ],
    };

    const baseChars = characterTemplates[cat] || characterTemplates['생활'];
    
    return baseChars.slice(0, 8).map((char, i) => {
      const emotion = emotions[i];
      const angle = angles[i];
      const angleName = angleNames[i];
      
      // 대사 생성
      let dialogue = '';
      if (emotion.isSubscribe) {
        dialogue = `${emotion.start} ${char.name}인데! ${char.tip}! ${getRandomDetail(char)}! 이런 꿀팁 매일 받고 싶으면 구독 눌러줘~`;
      } else if (emotion.tone === 'worried') {
        dialogue = `${emotion.start} ${char.name}인데... ${char.tip}... ${getRandomDetail(char)}... 진짜야...`;
      } else if (emotion.tone === 'cute') {
        dialogue = `${emotion.start} ${char.name}인데~ ${char.tip}~ ${getRandomDetail(char)}~ 약속해~`;
      } else if (emotion.tone === 'excited') {
        dialogue = `${emotion.start} ${char.name}인데! ${char.tip}!! ${getRandomDetail(char)}!! 진짜 신세계!!`;
      } else if (emotion.tone === 'angry') {
        dialogue = `${emotion.start} ${char.name}인데! ${char.tip}! ${getRandomDetail(char)}! 진짜 달라져!`;
      } else if (emotion.tone === 'grumpy') {
        dialogue = `${emotion.start} ${char.name}인데. ${char.tip}. 아 진짜. ${getRandomDetail(char)}. 답답해.`;
      } else {
        dialogue = `${emotion.start} ${char.name}인데. ${char.tip}. ${getRandomDetail(char)}. 그래야 진짜 차이가 나는 건데.`;
      }

      // 이미지 프롬프트 생성
      const imagePrompt = `A photorealistic 3D Pixar-style animated plump ${char.name} with big expressive cartoon eyes filled with ${emotion.tone} energy and a pouty ${emotion.tone} mouth, chubby adorable proportions, small stubby cartoon arms gesturing dynamically, a tiny supporting object nearby with cute supportive face, a defeated wrong-method object in soft-blurred background with sad face, ${angle} capturing the action moment, photorealistic detailed environment with warm lighting, cinematic warm color grading with cozy atmosphere, dramatic side lighting, subtle film grain, Pixar animation style with charming exaggerated expressions, no people visible no human faces, 9:16 vertical portrait orientation, full frame`;

      // Grok 프롬프트
      const grokPrompt = `Create a 10 second video. \nThe character speaks in ${emotion.voice}: \n"${dialogue}"`;

      return {
        id: i,
        emoji: char.emoji,
        name: char.name,
        emotion: emotion.name,
        angle: angleName,
        dialogue,
        imagePrompt,
        grokPrompt,
        tip: char.tip,
      };
    });
  };

  const getRandomDetail = (char) => {
    const details = [
      '진짜 달라져',
      '하루 5분이면 끝',
      '한 번 해봐',
      '효과 확실해',
      '꿀팁 중에 꿀팁',
    ];
    return details[Math.floor(Math.random() * details.length)];
  };

  const toggleChar = (id) => {
    if (selectedChars.includes(id)) {
      setSelectedChars(selectedChars.filter(c => c !== id));
    } else if (selectedChars.length < 5) {
      setSelectedChars([...selectedChars, id]);
    }
  };

  const goToResult = async () => {
    if (selectedChars.length === 5) {
      setStep('result');
      const newCount = generationsUsed + 1;
      setGenerationsUsed(newCount);
      await saveUsage(newCount);
      
      // 히스토리 저장
      const historyItem = {
        id: Date.now(),
        timestamp: Date.now(),
        topic,
        category,
        characters: selectedChars.map(id => characters[id]),
      };
      try {
        await storage.set(`history:${historyItem.id}`, JSON.stringify(historyItem));
        setHistory([historyItem, ...history]);
      } catch (e) { console.log('history save:', e); }
    }
  };

  const copyText = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const upgradeToPremium = async () => {
    setIsPremium(true);
    await saveUsage(generationsUsed, true);
    setShowPaywall(false);
    alert('🎉 프리미엄 활성화! 무제한 생성 가능합니다.');
  };

  const deleteHistory = async (id) => {
    try {
      await storage.delete(`history:${id}`);
      setHistory(history.filter(h => h.id !== id));
    } catch (e) { console.log('delete:', e); }
  };

  const reset = () => {
    setTopic('');
    setCharacters([]);
    setSelectedChars([]);
    setStep('input');
  };

  const getSelectedTitle = () => {
    const titles = {
      '요리': `이것만 하면 식당 맛 되는 ${topic} 꿀팁 5가지`,
      '생활': `${topic} 안 하면 큰일나는 5가지`,
      '건강': `${topic} 진짜 효과 있는 5가지 (충격)`,
      '절약': `${topic}으로 매달 ○만원 절약하는 5가지`,
    };
    return titles[category] || `${topic} 진짜 꿀팁 5가지`;
  };

  const getDescription = () => {
    const selected = selectedChars.map(id => characters[id]);
    return `[훅 한 줄] 😱\n사물들이 직접 알려주는 ${topic} 꿀팁 5가지\n\n${selected.map(c => `🔸 ${c.emoji} ${c.name}: ${c.tip}`).join('\n')}\n\n💡 작은 차이가 큰 변화 만듭니다\n🛒 영상 속 다양한 꿀템은 이곳에서 만나보세요!\n\nhttps://influencers.coupang.com/s/bwkiii\n\n#${topic} #꿀팁 #생활꿀팁 #${category} #사물의소리\n\n* 이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.`;
  };

  const getPinnedComment = () => {
    const selected = selectedChars.map(id => characters[id]);
    return `✅ ${topic} 꿀팁 체크리스트!\n\n${selected.map(c => `☑️ ${c.emoji} ${c.tip}`).join('\n')}\n\n🛒 영상 속 다양한 꿀템은 이곳에서 만나보세요!\n\nhttps://influencers.coupang.com/s/bwkiii\n\n💬 어떤 게 가장 충격이었어요?\n댓글로 알려줘요~\n\n⚠️ 이거 모르고 살았던 사람 손 ✋\n\n* 이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.`;
  };

  return (
    <div className="min-h-screen" style={{ 
      background: 'linear-gradient(135deg, #FFF8F0 0%, #FFE8D6 50%, #FFD8C2 100%)',
      fontFamily: '"Noto Sans KR", -apple-system, sans-serif'
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Noto+Sans+KR:wght@300;400;500;700;900&family=Bagel+Fat+One&display=swap');
        
        .display-font { font-family: 'Playfair Display', serif; }
        .accent-font { font-family: 'Bagel Fat One', cursive; }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        @keyframes shimmer {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        @keyframes pop {
          0% { transform: scale(0.8); opacity: 0; }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); opacity: 1; }
        }
        
        @keyframes slide-up {
          0% { transform: translateY(20px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        
        .animate-float { animation: float 3s ease-in-out infinite; }
        .animate-pop { animation: pop 0.4s ease-out; }
        .animate-slide-up { animation: slide-up 0.5s ease-out; }
        
        .gradient-text {
          background: linear-gradient(135deg, #FF6B35 0%, #F7931E 50%, #FFD700 100%);
          background-size: 200% 200%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 3s ease-in-out infinite;
        }
        
        .glass-card {
          background: rgba(255, 255, 255, 0.7);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 8px 32px rgba(255, 107, 53, 0.1);
        }
        
        .char-card {
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        
        .char-card:hover {
          transform: translateY(-4px) rotate(-1deg);
        }
        
        .char-card.selected {
          transform: translateY(-6px) rotate(-2deg);
          box-shadow: 0 16px 48px rgba(255, 107, 53, 0.3);
        }
        
        .grain-bg {
          background-image: 
            radial-gradient(circle at 20% 50%, rgba(255, 200, 100, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(255, 150, 100, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 40% 20%, rgba(255, 220, 150, 0.15) 0%, transparent 50%);
        }
        
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: rgba(255, 248, 240, 0.5); }
        ::-webkit-scrollbar-thumb { background: #FF6B35; border-radius: 10px; }
      `}</style>

      <div className="grain-bg min-h-screen">
        {/* Header */}
        <header className="px-6 py-6 flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setStep('landing')}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center" 
                 style={{ background: 'linear-gradient(135deg, #FF6B35, #FFD700)', boxShadow: '0 4px 20px rgba(255, 107, 53, 0.3)' }}>
              <Sparkles className="text-white" size={24} />
            </div>
            <div>
              <h1 className="display-font text-2xl font-black tracking-tight" style={{ color: '#2D1B0F' }}>
                ShortsForge
              </h1>
              <p className="text-xs font-medium" style={{ color: '#8B5E3C' }}>by 사물의소리</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {step !== 'landing' && (
              <button 
                onClick={() => setStep('history')}
                className="px-4 py-2 rounded-full text-sm font-medium transition-all hover:scale-105"
                style={{ background: 'rgba(255, 255, 255, 0.6)', color: '#2D1B0F' }}
              >
                <BookOpen size={16} className="inline mr-1" />
                히스토리 ({history.length})
              </button>
            )}
            {!isPremium && (
              <div className="px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2"
                   style={{ background: 'rgba(255, 107, 53, 0.1)', color: '#FF6B35' }}>
                <span>{Math.max(0, 3 - generationsUsed)}/3</span>
                <span className="text-xs">무료</span>
              </div>
            )}
            {isPremium && (
              <div className="px-4 py-2 rounded-full text-sm font-bold flex items-center gap-1"
                   style={{ background: 'linear-gradient(135deg, #FFD700, #FF6B35)', color: 'white' }}>
                <Star size={14} fill="white" />
                PRO
              </div>
            )}
          </div>
        </header>

        {/* Landing Page */}
        {step === 'landing' && (
          <div className="max-w-6xl mx-auto px-6 py-12">
            <div className="text-center mb-16 animate-slide-up">
              <div className="inline-block mb-6 px-4 py-2 rounded-full" style={{ background: 'rgba(255, 107, 53, 0.1)' }}>
                <span className="text-sm font-bold" style={{ color: '#FF6B35' }}>
                  ✨ AI 숏츠 자동 생성기
                </span>
              </div>
              <h1 className="display-font text-7xl md:text-8xl font-black leading-none mb-6" style={{ color: '#2D1B0F' }}>
                30분만에<br/>
                <span className="gradient-text">바이럴 숏츠</span><br/>
                완성하세요
              </h1>
              <p className="text-xl mb-10 max-w-2xl mx-auto" style={{ color: '#8B5E3C' }}>
                주제만 입력하면 8개 캐릭터 자동 생성.<br/>
                대본, 이미지 프롬프트, 영상 프롬프트, 설명란까지 한 번에.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <button 
                  onClick={() => setStep('input')}
                  className="px-10 py-5 rounded-2xl text-lg font-bold text-white transition-all hover:scale-105 hover:shadow-2xl flex items-center gap-2"
                  style={{ 
                    background: 'linear-gradient(135deg, #FF6B35, #FFD700)',
                    boxShadow: '0 10px 40px rgba(255, 107, 53, 0.4)'
                  }}
                >
                  <Wand2 size={20} />
                  무료로 시작하기
                </button>
                <button 
                  onClick={() => setShowPaywall(true)}
                  className="px-10 py-5 rounded-2xl text-lg font-bold transition-all hover:scale-105 flex items-center gap-2"
                  style={{ background: 'rgba(255, 255, 255, 0.7)', color: '#2D1B0F', backdropFilter: 'blur(10px)' }}
                >
                  💎 프로 플랜 보기
                </button>
              </div>
            </div>

            {/* Features Grid */}
            <div className="grid md:grid-cols-3 gap-6 mb-16">
              {[
                { icon: '🎬', title: '5장면 자동 생성', desc: '검증된 공식으로 바이럴 대본 5장면 자동 생성' },
                { icon: '🎨', title: '8개 캐릭터 선택', desc: '다양한 감정의 캐릭터 8개에서 5개 골라쓰기' },
                { icon: '📋', title: '원클릭 복사', desc: '제미나이/그록 프롬프트 한 번 클릭으로 복사' },
                { icon: '🚀', title: '시즌 트렌드 반영', desc: '시청자가 좋아할 만한 주제 자동 추천' },
                { icon: '💰', title: '쿠팡 링크 자동 삽입', desc: '설명란/고정댓글에 자동으로 링크 삽입' },
                { icon: '📊', title: '히스토리 관리', desc: '만든 영상 다 저장하고 중복 방지' },
              ].map((feat, i) => (
                <div key={i} className="glass-card p-6 rounded-3xl animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="text-5xl mb-4">{feat.icon}</div>
                  <h3 className="display-font text-xl font-bold mb-2" style={{ color: '#2D1B0F' }}>{feat.title}</h3>
                  <p className="text-sm" style={{ color: '#8B5E3C' }}>{feat.desc}</p>
                </div>
              ))}
            </div>

            {/* Pricing Preview */}
            <div className="glass-card rounded-3xl p-8 text-center">
              <div className="inline-block mb-4 px-3 py-1 rounded-full text-xs font-bold" style={{ background: '#FFE8D6', color: '#FF6B35' }}>
                💎 PRO 플랜
              </div>
              <h3 className="display-font text-4xl font-black mb-2" style={{ color: '#2D1B0F' }}>
                월 19,900원
              </h3>
              <p className="mb-4" style={{ color: '#8B5E3C' }}>무제한 생성 + 모든 기능 잠금 해제</p>
              <button 
                onClick={() => setShowPaywall(true)}
                className="px-8 py-3 rounded-full font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #FF6B35, #FFD700)' }}
              >
                자세히 보기
              </button>
            </div>
          </div>
        )}

        {/* Input Step */}
        {step === 'input' && (
          <div className="max-w-3xl mx-auto px-6 py-12 animate-slide-up">
            <div className="mb-8">
              <p className="text-sm font-medium mb-2" style={{ color: '#FF6B35' }}>STEP 1 of 3</p>
              <h2 className="display-font text-5xl font-black mb-3" style={{ color: '#2D1B0F' }}>
                어떤 주제로 만들까요?
              </h2>
              <p style={{ color: '#8B5E3C' }}>구체적일수록 좋은 결과가 나옵니다</p>
            </div>

            <div className="glass-card rounded-3xl p-8 mb-6">
              <label className="block text-sm font-bold mb-3" style={{ color: '#2D1B0F' }}>
                📝 영상 주제
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="예: 냉장고 정리 꿀팁, 다이소 꿀템, 청소 비법..."
                className="w-full px-5 py-4 rounded-2xl text-lg outline-none transition-all"
                style={{ 
                  background: 'rgba(255, 255, 255, 0.8)',
                  border: '2px solid transparent',
                  color: '#2D1B0F'
                }}
                onFocus={(e) => e.target.style.borderColor = '#FF6B35'}
                onBlur={(e) => e.target.style.borderColor = 'transparent'}
              />

              <label className="block text-sm font-bold mt-6 mb-3" style={{ color: '#2D1B0F' }}>
                🎯 카테고리
              </label>
              <div className="grid grid-cols-4 gap-3">
                {['요리', '생활', '건강', '절약'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className="py-3 rounded-2xl font-bold transition-all"
                    style={{
                      background: category === cat ? 'linear-gradient(135deg, #FF6B35, #FFD700)' : 'rgba(255, 255, 255, 0.6)',
                      color: category === cat ? 'white' : '#2D1B0F',
                      transform: category === cat ? 'scale(1.05)' : 'scale(1)',
                      boxShadow: category === cat ? '0 8px 24px rgba(255, 107, 53, 0.3)' : 'none'
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={generateCharacters}
              disabled={!topic.trim() || loading}
              className="w-full py-5 rounded-2xl text-lg font-bold text-white transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ 
                background: 'linear-gradient(135deg, #FF6B35, #FFD700)',
                boxShadow: '0 10px 40px rgba(255, 107, 53, 0.4)'
              }}
            >
              {loading ? (
                <>
                  <Sparkles className="animate-spin" size={20} />
                  생성 중...
                </>
              ) : (
                <>
                  <Wand2 size={20} />
                  ✨ 8개 캐릭터 자동 생성하기
                </>
              )}
            </button>
          </div>
        )}

        {/* Characters Selection */}
        {step === 'characters' && (
          <div className="max-w-6xl mx-auto px-6 py-12 animate-slide-up">
            <div className="mb-8">
              <p className="text-sm font-medium mb-2" style={{ color: '#FF6B35' }}>STEP 2 of 3</p>
              <h2 className="display-font text-5xl font-black mb-3" style={{ color: '#2D1B0F' }}>
                5개 캐릭터를 선택하세요
              </h2>
              <p style={{ color: '#8B5E3C' }}>
                {selectedChars.length}/5 선택됨 · 다양한 감정으로 영상이 지루하지 않게
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {characters.map((char) => (
                <div
                  key={char.id}
                  onClick={() => toggleChar(char.id)}
                  className={`char-card cursor-pointer rounded-3xl p-5 ${selectedChars.includes(char.id) ? 'selected' : ''}`}
                  style={{
                    background: selectedChars.includes(char.id) 
                      ? 'linear-gradient(135deg, #FFF, #FFE8D6)' 
                      : 'rgba(255, 255, 255, 0.7)',
                    border: selectedChars.includes(char.id) ? '3px solid #FF6B35' : '3px solid transparent',
                    backdropFilter: 'blur(10px)',
                  }}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="text-5xl">{char.emoji}</div>
                    {selectedChars.includes(char.id) && (
                      <div className="w-8 h-8 rounded-full flex items-center justify-center animate-pop"
                           style={{ background: 'linear-gradient(135deg, #FF6B35, #FFD700)' }}>
                        <Check className="text-white" size={18} />
                      </div>
                    )}
                  </div>
                  <h3 className="display-font text-xl font-bold mb-1" style={{ color: '#2D1B0F' }}>
                    {char.name}
                  </h3>
                  <p className="text-xs font-medium mb-2" style={{ color: '#FF6B35' }}>
                    {char.emotion} · {char.angle}
                  </p>
                  <p className="text-sm" style={{ color: '#8B5E3C' }}>
                    {char.dialogue.slice(0, 50)}...
                  </p>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep('input')}
                className="px-6 py-4 rounded-2xl font-bold"
                style={{ background: 'rgba(255, 255, 255, 0.7)', color: '#2D1B0F' }}
              >
                ← 뒤로
              </button>
              <button
                onClick={goToResult}
                disabled={selectedChars.length !== 5}
                className="flex-1 py-4 rounded-2xl text-lg font-bold text-white transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ 
                  background: 'linear-gradient(135deg, #FF6B35, #FFD700)',
                  boxShadow: selectedChars.length === 5 ? '0 10px 40px rgba(255, 107, 53, 0.4)' : 'none'
                }}
              >
                풀셋 결과 보기
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Result Page */}
        {step === 'result' && (
          <div className="max-w-5xl mx-auto px-6 py-12 animate-slide-up">
            <div className="mb-8 flex justify-between items-end">
              <div>
                <p className="text-sm font-medium mb-2" style={{ color: '#FF6B35' }}>✅ STEP 3 of 3 - 완료</p>
                <h2 className="display-font text-5xl font-black mb-3" style={{ color: '#2D1B0F' }}>
                  🎉 풀셋 완성!
                </h2>
                <p style={{ color: '#8B5E3C' }}>모든 프롬프트가 준비됐어요. 복사해서 사용하세요.</p>
              </div>
              <button
                onClick={reset}
                className="px-6 py-3 rounded-2xl font-bold flex items-center gap-2"
                style={{ background: 'linear-gradient(135deg, #FF6B35, #FFD700)', color: 'white' }}
              >
                <Plus size={18} />
                새로 만들기
              </button>
            </div>

            {/* Title */}
            <div className="glass-card rounded-3xl p-6 mb-4">
              <div className="flex justify-between items-start mb-3">
                <h3 className="display-font text-2xl font-bold flex items-center gap-2" style={{ color: '#2D1B0F' }}>
                  🎯 영상 제목
                </h3>
                <button 
                  onClick={() => copyText(getSelectedTitle(), 'title')}
                  className="px-4 py-2 rounded-xl font-medium text-sm flex items-center gap-1 transition-all"
                  style={{ background: copiedId === 'title' ? '#4ADE80' : '#FF6B35', color: 'white' }}
                >
                  {copiedId === 'title' ? <Check size={14} /> : <Copy size={14} />}
                  {copiedId === 'title' ? '복사됨!' : '복사'}
                </button>
              </div>
              <p className="text-lg font-bold" style={{ color: '#2D1B0F' }}>{getSelectedTitle()}</p>
            </div>

            {/* Scenes */}
            {selectedChars.map((charId, idx) => {
              const char = characters[charId];
              return (
                <div key={charId} className="glass-card rounded-3xl p-6 mb-4 animate-slide-up" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="text-4xl">{char.emoji}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="display-font text-2xl font-bold" style={{ color: '#2D1B0F' }}>
                          SC{idx + 1} · {char.name}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-xs px-2 py-1 rounded-full font-medium" 
                              style={{ background: '#FFE8D6', color: '#FF6B35' }}>
                          {char.emotion}
                        </span>
                        <span className="text-xs px-2 py-1 rounded-full font-medium" 
                              style={{ background: '#FFE8D6', color: '#FF6B35' }}>
                          {char.angle}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Dialogue */}
                  <div className="mb-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-bold" style={{ color: '#8B5E3C' }}>📝 대본</span>
                      <button 
                        onClick={() => copyText(char.dialogue, `dialog-${charId}`)}
                        className="text-xs px-3 py-1 rounded-lg font-medium flex items-center gap-1"
                        style={{ background: copiedId === `dialog-${charId}` ? '#4ADE80' : 'rgba(255, 107, 53, 0.1)', 
                                color: copiedId === `dialog-${charId}` ? 'white' : '#FF6B35' }}
                      >
                        {copiedId === `dialog-${charId}` ? <Check size={12} /> : <Copy size={12} />}
                        {copiedId === `dialog-${charId}` ? '복사됨' : '복사'}
                      </button>
                    </div>
                    <p className="text-sm p-3 rounded-xl" style={{ background: 'rgba(255, 255, 255, 0.5)', color: '#2D1B0F' }}>
                      {char.dialogue}
                    </p>
                  </div>

                  {/* Image Prompt */}
                  <div className="mb-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-bold" style={{ color: '#8B5E3C' }}>🖼️ 제미나이 이미지 프롬프트</span>
                      <button 
                        onClick={() => copyText(char.imagePrompt, `img-${charId}`)}
                        className="text-xs px-3 py-1 rounded-lg font-medium flex items-center gap-1"
                        style={{ background: copiedId === `img-${charId}` ? '#4ADE80' : 'rgba(255, 107, 53, 0.1)', 
                                color: copiedId === `img-${charId}` ? 'white' : '#FF6B35' }}
                      >
                        {copiedId === `img-${charId}` ? <Check size={12} /> : <Copy size={12} />}
                        {copiedId === `img-${charId}` ? '복사됨' : '복사'}
                      </button>
                    </div>
                    <p className="text-xs p-3 rounded-xl font-mono" style={{ background: 'rgba(255, 255, 255, 0.5)', color: '#5C3B1E' }}>
                      {char.imagePrompt}
                    </p>
                  </div>

                  {/* Grok Prompt */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-bold" style={{ color: '#8B5E3C' }}>🎙️ Grok 비디오 프롬프트</span>
                      <button 
                        onClick={() => copyText(char.grokPrompt, `grok-${charId}`)}
                        className="text-xs px-3 py-1 rounded-lg font-medium flex items-center gap-1"
                        style={{ background: copiedId === `grok-${charId}` ? '#4ADE80' : 'rgba(255, 107, 53, 0.1)', 
                                color: copiedId === `grok-${charId}` ? 'white' : '#FF6B35' }}
                      >
                        {copiedId === `grok-${charId}` ? <Check size={12} /> : <Copy size={12} />}
                        {copiedId === `grok-${charId}` ? '복사됨' : '복사'}
                      </button>
                    </div>
                    <p className="text-xs p-3 rounded-xl font-mono whitespace-pre-line" style={{ background: 'rgba(255, 255, 255, 0.5)', color: '#5C3B1E' }}>
                      {char.grokPrompt}
                    </p>
                  </div>
                </div>
              );
            })}

            {/* Description */}
            <div className="glass-card rounded-3xl p-6 mb-4">
              <div className="flex justify-between items-start mb-3">
                <h3 className="display-font text-2xl font-bold" style={{ color: '#2D1B0F' }}>📝 영상 설명란</h3>
                <button 
                  onClick={() => copyText(getDescription(), 'desc')}
                  className="px-4 py-2 rounded-xl font-medium text-sm flex items-center gap-1"
                  style={{ background: copiedId === 'desc' ? '#4ADE80' : '#FF6B35', color: 'white' }}
                >
                  {copiedId === 'desc' ? <Check size={14} /> : <Copy size={14} />}
                  {copiedId === 'desc' ? '복사됨!' : '복사'}
                </button>
              </div>
              <pre className="text-sm p-4 rounded-xl whitespace-pre-wrap" style={{ background: 'rgba(255, 255, 255, 0.5)', color: '#2D1B0F' }}>
                {getDescription()}
              </pre>
            </div>

            {/* Pinned Comment */}
            <div className="glass-card rounded-3xl p-6 mb-4">
              <div className="flex justify-between items-start mb-3">
                <h3 className="display-font text-2xl font-bold" style={{ color: '#2D1B0F' }}>💬 고정 댓글</h3>
                <button 
                  onClick={() => copyText(getPinnedComment(), 'pinned')}
                  className="px-4 py-2 rounded-xl font-medium text-sm flex items-center gap-1"
                  style={{ background: copiedId === 'pinned' ? '#4ADE80' : '#FF6B35', color: 'white' }}
                >
                  {copiedId === 'pinned' ? <Check size={14} /> : <Copy size={14} />}
                  {copiedId === 'pinned' ? '복사됨!' : '복사'}
                </button>
              </div>
              <pre className="text-sm p-4 rounded-xl whitespace-pre-wrap" style={{ background: 'rgba(255, 255, 255, 0.5)', color: '#2D1B0F' }}>
                {getPinnedComment()}
              </pre>
            </div>

            <div className="text-center py-6">
              <p className="text-sm" style={{ color: '#8B5E3C' }}>
                🎬 제미나이 → 그록 → CapCut 순서로 영상 만드세요!
              </p>
            </div>
          </div>
        )}

        {/* History */}
        {step === 'history' && (
          <div className="max-w-5xl mx-auto px-6 py-12 animate-slide-up">
            <div className="mb-8">
              <h2 className="display-font text-5xl font-black mb-3" style={{ color: '#2D1B0F' }}>
                📚 영상 히스토리
              </h2>
              <p style={{ color: '#8B5E3C' }}>지금까지 만든 영상 {history.length}개</p>
            </div>

            {history.length === 0 ? (
              <div className="glass-card rounded-3xl p-12 text-center">
                <div className="text-6xl mb-4">🎬</div>
                <p style={{ color: '#8B5E3C' }}>아직 만든 영상이 없어요. 첫 영상을 만들어보세요!</p>
                <button 
                  onClick={() => setStep('input')}
                  className="mt-6 px-6 py-3 rounded-2xl font-bold text-white"
                  style={{ background: 'linear-gradient(135deg, #FF6B35, #FFD700)' }}
                >
                  영상 만들기
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {history.map(item => (
                  <div key={item.id} className="glass-card rounded-2xl p-5 flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs px-2 py-1 rounded-full font-medium" 
                              style={{ background: '#FFE8D6', color: '#FF6B35' }}>
                          {item.category}
                        </span>
                        <p className="text-xs" style={{ color: '#8B5E3C' }}>
                          {new Date(item.timestamp).toLocaleDateString('ko-KR')}
                        </p>
                      </div>
                      <p className="display-font text-xl font-bold" style={{ color: '#2D1B0F' }}>
                        {item.topic}
                      </p>
                      <div className="flex gap-2 mt-2">
                        {item.characters.map((c, i) => (
                          <span key={i} className="text-2xl">{c.emoji}</span>
                        ))}
                      </div>
                    </div>
                    <button 
                      onClick={() => deleteHistory(item.id)}
                      className="p-2 rounded-full transition-all hover:scale-110"
                      style={{ background: 'rgba(255, 100, 100, 0.1)', color: '#FF6B35' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Paywall Modal */}
        {showPaywall && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 animate-pop"
               style={{ background: 'rgba(45, 27, 15, 0.6)', backdropFilter: 'blur(10px)' }}>
            <div className="glass-card rounded-3xl p-8 max-w-md w-full relative" style={{ background: 'rgba(255, 255, 255, 0.95)' }}>
              <button 
                onClick={() => setShowPaywall(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(0, 0, 0, 0.05)' }}
              >
                <X size={18} />
              </button>
              
              <div className="text-center mb-6">
                <div className="inline-block mb-4 px-3 py-1 rounded-full" style={{ background: 'linear-gradient(135deg, #FFD700, #FF6B35)' }}>
                  <span className="text-white text-xs font-bold flex items-center gap-1">
                    <Star size={12} fill="white" />
                    PRO PLAN
                  </span>
                </div>
                <h3 className="display-font text-4xl font-black mb-2" style={{ color: '#2D1B0F' }}>
                  무제한 생성
                </h3>
                <p style={{ color: '#8B5E3C' }}>한도 없이 모든 기능 잠금 해제</p>
              </div>

              <div className="text-center mb-6">
                <div className="flex items-baseline justify-center gap-1">
                  <span className="display-font text-6xl font-black gradient-text">19,900</span>
                  <span className="text-xl font-bold" style={{ color: '#8B5E3C' }}>원/월</span>
                </div>
                <p className="text-xs mt-2" style={{ color: '#8B5E3C' }}>언제든 해지 가능</p>
              </div>

              <div className="space-y-3 mb-6">
                {[
                  '무제한 영상 생성',
                  '모든 카테고리 잠금 해제',
                  '시즌 트렌드 추천',
                  '히스토리 무제한 저장',
                  '쿠팡 파트너스 자동 삽입',
                  '우선 업데이트',
                ].map((feat, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center"
                         style={{ background: 'linear-gradient(135deg, #FF6B35, #FFD700)' }}>
                      <Check className="text-white" size={12} />
                    </div>
                    <span className="text-sm" style={{ color: '#2D1B0F' }}>{feat}</span>
                  </div>
                ))}
              </div>

              <button 
                onClick={upgradeToPremium}
                className="w-full py-4 rounded-2xl text-white font-bold text-lg transition-all hover:scale-105"
                style={{ 
                  background: 'linear-gradient(135deg, #FF6B35, #FFD700)',
                  boxShadow: '0 10px 30px rgba(255, 107, 53, 0.4)'
                }}
              >
                ✨ 지금 PRO 시작하기
              </button>
              
              <p className="text-xs text-center mt-3" style={{ color: '#8B5E3C' }}>
                💳 데모용 - 클릭 시 즉시 활성화
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
