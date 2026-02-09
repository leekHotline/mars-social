import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { normalizeAnswerMode } from '@/src/domain/answer-mode';
import { useMarsStore } from '@/src/store/useMarsStore';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

function GlassStat(props: { label: string; value: string }) {
  return (
    <div style={styles.statCard}>
      <p style={styles.statLabel}>{props.label}</p>
      <p style={styles.statValue}>{props.value}</p>
    </div>
  );
}

export default function DiscoverWebScreen() {
  const candidates = useMarsStore((state) => state.candidates);
  const discoverIndex = useMarsStore((state) => state.discoverIndex);
  const answerMode = useMarsStore((state) => state.answerMode);
  const swipesSinceLastCard = useMarsStore((state) => state.swipesSinceLastCard);
  const pendingQuestionId = useMarsStore((state) => state.pendingQuestionId);
  const questions = useMarsStore((state) => state.questions);
  const askedQuestionIds = useMarsStore((state) => state.askedQuestionIds);
  const likedUserIds = useMarsStore((state) => state.likedUserIds);
  const matches = useMarsStore((state) => state.matches);
  const setAnswerMode = useMarsStore((state) => state.setAnswerMode);
  const swipeCurrent = useMarsStore((state) => state.swipeCurrent);
  const answerPendingQuestion = useMarsStore((state) => state.answerPendingQuestion);

  const [modeInput, setModeInput] = useState(String(answerMode));
  const [customThought, setCustomThought] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [refreshSeed, setRefreshSeed] = useState(0);

  const pageRef = useRef<HTMLDivElement | null>(null);
  const heroTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const pointerRef = useRef<HTMLDivElement | null>(null);
  const quickPointerXRef = useRef<((value: number) => gsap.core.Tween) | null>(null);
  const quickPointerYRef = useRef<((value: number) => gsap.core.Tween) | null>(null);
  const wheelOffsetRef = useRef(0);

  const currentCandidate = useMemo(() => {
    if (candidates.length === 0) {
      return null;
    }

    return candidates[discoverIndex % candidates.length];
  }, [candidates, discoverIndex]);

  const pendingQuestion = useMemo(
    () => questions.find((question) => question.id === pendingQuestionId) ?? null,
    [pendingQuestionId, questions]
  );

  const rotatedCandidates = useMemo(() => {
    if (candidates.length === 0) {
      return [];
    }

    const shift = refreshSeed % candidates.length;
    return [...candidates.slice(shift), ...candidates.slice(0, shift)].slice(0, 6);
  }, [candidates, refreshSeed]);

  useEffect(() => {
    setModeInput(String(answerMode));
  }, [answerMode]);

  useLayoutEffect(() => {
    if (!pageRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      heroTimelineRef.current = gsap
        .timeline({ defaults: { ease: 'power3.out', duration: 0.8 } })
        .from('.hero-reveal', { y: 30, opacity: 0, stagger: 0.08 })
        .from('.hero-fade', { opacity: 0, stagger: 0.06, duration: 0.45 }, '-=0.35');

      gsap.utils.toArray<HTMLElement>('.reveal-on-scroll').forEach((section) => {
        gsap.from(section, {
          y: 54,
          opacity: 0,
          filter: 'blur(8px)',
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
          },
        });
      });

      gsap.from('.stagger-card', {
        y: 36,
        opacity: 0,
        stagger: 0.08,
        duration: 0.6,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.stagger-zone',
          start: 'top 78%',
        },
      });

      gsap.to('.progress-line', {
        scaleX: 1,
        transformOrigin: 'left center',
        ease: 'none',
        scrollTrigger: {
          trigger: pageRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.25,
        },
      });

      gsap.to('.orb-one', {
        xPercent: 12,
        yPercent: -20,
        ease: 'none',
        scrollTrigger: {
          trigger: pageRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
        },
      });

      gsap.to('.orb-two', {
        xPercent: -10,
        yPercent: 20,
        ease: 'none',
        scrollTrigger: {
          trigger: pageRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
        },
      });
    }, pageRef);

    return () => {
      ctx.revert();
    };
  }, []);

  useLayoutEffect(() => {
    if (!pageRef.current) {
      return;
    }

    const items = pageRef.current.querySelectorAll('.refresh-item');
    if (items.length === 0) {
      return;
    }

    gsap.fromTo(
      items,
      {
        y: 22,
        opacity: 0,
        filter: 'blur(8px)',
      },
      {
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
        stagger: 0.06,
        duration: 0.48,
        ease: 'power3.out',
        clearProps: 'filter',
      }
    );
  }, [refreshSeed]);

  useEffect(() => {
    if (!pointerRef.current) {
      return;
    }

    quickPointerXRef.current = gsap.quickTo(pointerRef.current, 'x', {
      duration: 0.5,
      ease: 'power3.out',
    });
    quickPointerYRef.current = gsap.quickTo(pointerRef.current, 'y', {
      duration: 0.5,
      ease: 'power3.out',
    });
  }, []);

  const handleRefresh = useCallback(() => {
    setRefreshSeed((value) => value + 1);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === 'r') {
        event.preventDefault();
        heroTimelineRef.current?.restart();
        handleRefresh();
      }

      if (key === 'k') {
        event.preventDefault();
        setDialogOpen((value) => !value);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleRefresh]);

  const remainingSwipes = answerMode === 0 ? 0 : Math.max(answerMode - swipesSinceLastCard, 0);
  const soulMatchCount = matches.filter((item) => item.type === 'soul').length;
  const bestMatch = matches.length > 0 ? `${matches[0].percent}%` : '--';

  if (!currentCandidate) {
    return (
      <div style={styles.emptyPage}>
        <p style={styles.emptyText}>当前没有可展示用户</p>
      </div>
    );
  }

  return (
    <div
      ref={pageRef}
      onMouseMove={(event) => {
        const moveX = ((event.clientX / window.innerWidth) * 2 - 1) * 30;
        const moveY = ((event.clientY / window.innerHeight) * 2 - 1) * 24 + wheelOffsetRef.current;
        quickPointerXRef.current?.(moveX);
        quickPointerYRef.current?.(moveY);
      }}
      onWheel={(event) => {
        wheelOffsetRef.current = gsap.utils.clamp(-80, 80, wheelOffsetRef.current + event.deltaY * 0.09);
        quickPointerYRef.current?.(wheelOffsetRef.current);
      }}
      style={styles.page}>
      <div style={styles.progressRail}>
        <div className="progress-line" style={styles.progressLine} />
      </div>

      <div className="orb-one" style={styles.orbOne} />
      <div className="orb-two" style={styles.orbTwo} />
      <div ref={pointerRef} style={styles.pointerOrb} />

      <header style={styles.header}>
        <motion.div className="hero-reveal" style={styles.logoBadge} whileHover={{ scale: 1.04 }}>
          Mars Social · Premium Motion UI
        </motion.div>
        <motion.h1 className="hero-reveal" style={styles.heroTitle}>
          白色毛玻璃交互系统
        </motion.h1>
        <motion.p className="hero-fade" style={styles.heroDesc}>
          核心焦点是“边划边答”的沉浸反馈。滚动驱动叙事，微交互持续回应用户输入，让界面自然且有记忆点。
        </motion.p>

        <div style={styles.heroActions}>
          <motion.button
            className="hero-fade"
            type="button"
            style={styles.primaryAction}
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleRefresh}>
            Refresh 推荐卡片
          </motion.button>

          <Dialog.Root open={dialogOpen} onOpenChange={setDialogOpen}>
            <Dialog.Trigger asChild>
              <motion.button
                className="hero-fade"
                type="button"
                style={styles.ghostAction}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.97 }}>
                打开交互说明（K）
              </motion.button>
            </Dialog.Trigger>

            <AnimatePresence>
              {dialogOpen ? (
                <Dialog.Portal forceMount>
                  <Dialog.Overlay asChild>
                    <motion.div
                      style={styles.dialogOverlay}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    />
                  </Dialog.Overlay>
                  <Dialog.Content asChild>
                    <motion.div
                      style={styles.dialogContent}
                      initial={{ opacity: 0, y: 20, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 12, scale: 0.97 }}
                      transition={{ duration: 0.24, ease: 'easeOut' }}>
                      <Dialog.Title style={styles.dialogTitle}>交互清单</Dialog.Title>
                      <Dialog.Description style={styles.dialogDesc}>
                        R 键触发刷新动画，K 键控制弹窗，滚轮驱动背景运动，悬浮和点击使用 Motion 微交互反馈。
                      </Dialog.Description>
                      <div style={styles.dialogList}>
                        <p style={styles.dialogItem}>1. 入场：Hero 渐进 + 交错</p>
                        <p style={styles.dialogItem}>2. 滚动：GSAP ScrollTrigger 章节显隐</p>
                        <p style={styles.dialogItem}>3. 刷新：推荐卡片渐进重排</p>
                        <p style={styles.dialogItem}>4. 弹出：Dialog + Motion 过渡</p>
                      </div>
                      <Dialog.Close asChild>
                        <button type="button" style={styles.dialogClose}>
                          关闭
                        </button>
                      </Dialog.Close>
                    </motion.div>
                  </Dialog.Content>
                </Dialog.Portal>
              ) : null}
            </AnimatePresence>
          </Dialog.Root>
        </div>
      </header>

      <section className="reveal-on-scroll" style={styles.interactionSection}>
        <div style={styles.sectionHeader}>
          <p style={styles.sectionLabel}>Core Interaction</p>
          <h2 style={styles.sectionTitle}>边划边答 + 实时匹配反馈</h2>
        </div>

        <div style={styles.commandPanel}>
          <div style={styles.modeBlock}>
            <p style={styles.modeLabel}>答题触发频率（0-99）</p>
            <div style={styles.modeControl}>
              <input
                value={modeInput}
                onChange={(event) => setModeInput(event.target.value)}
                style={styles.modeInput}
                inputMode="numeric"
                aria-label="answer mode"
              />
              <motion.button
                type="button"
                style={styles.modeButton}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  const parsed = Number.parseInt(modeInput, 10);
                  const mode = normalizeAnswerMode(Number.isNaN(parsed) ? answerMode : parsed);
                  setAnswerMode(mode);
                  setModeInput(String(mode));
                }}>
                应用
              </motion.button>
            </div>
            <p style={styles.modeHint}>
              当前每滑动 {answerMode} 人触发一次提问，距离下一张卡牌还有 {remainingSwipes} 次。
            </p>
          </div>

          <motion.div style={styles.profileCard} whileHover={{ y: -4 }}>
            <div style={styles.profileTop}>
              <h3 style={styles.profileName}>{currentCandidate.name}</h3>
              <span style={styles.profileMeta}>
                {currentCandidate.age} 岁 · {currentCandidate.city}
              </span>
            </div>
            <p style={styles.profileBio}>{currentCandidate.bio}</p>
            <div style={styles.tagRow}>
              {currentCandidate.tags.map((tag) => (
                <span key={tag} style={styles.tag}>
                  {tag}
                </span>
              ))}
            </div>
            <div style={styles.profileActions}>
              <motion.button
                type="button"
                style={styles.passButton}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => swipeCurrent(false)}>
                左滑略过
              </motion.button>
              <motion.button
                type="button"
                style={styles.likeButton}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => swipeCurrent(true)}>
                右滑喜欢
              </motion.button>
            </div>
          </motion.div>
        </div>

        <AnimatePresence>
          {pendingQuestion ? (
            <motion.div
              style={styles.questionPanel}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}>
              <p style={styles.questionTag}>必答卡牌</p>
              <p style={styles.questionTitle}>{pendingQuestion.prompt}</p>
              <div style={styles.questionOptions}>
                {pendingQuestion.options.map((option) => (
                  <motion.button
                    key={option.id}
                    type="button"
                    style={styles.optionButton}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      answerPendingQuestion(option.id, customThought);
                      setCustomThought('');
                    }}>
                    {option.label}
                  </motion.button>
                ))}
              </div>
              <input
                value={customThought}
                onChange={(event) => setCustomThought(event.target.value)}
                placeholder="其它想法（可选）"
                style={styles.thoughtInput}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </section>

      <section className="reveal-on-scroll stagger-zone" style={styles.recommendSection}>
        <div style={styles.sectionHeader}>
          <p style={styles.sectionLabel}>Refresh + Hover</p>
          <h2 style={styles.sectionTitle}>推荐池（渐进出现）</h2>
        </div>

        <div style={styles.grid}>
          {rotatedCandidates.map((candidate) => (
            <motion.article
              key={`${candidate.id}_${refreshSeed}`}
              className="refresh-item stagger-card"
              style={styles.gridCard}
              whileHover={{ y: -8, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}>
              <p style={styles.gridName}>{candidate.name}</p>
              <p style={styles.gridMeta}>
                {candidate.city} · {candidate.goal === 'long_term' ? '长期关系' : '友谊社交'}
              </p>
              <p style={styles.gridBio}>{candidate.bio}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="reveal-on-scroll" style={styles.metricsSection}>
        <div style={styles.sectionHeader}>
          <p style={styles.sectionLabel}>Scroll Story</p>
          <h2 style={styles.sectionTitle}>连续反馈指标</h2>
        </div>
        <div style={styles.statGrid}>
          <GlassStat label="已回答卡牌" value={`${askedQuestionIds.length}`} />
          <GlassStat label="喜欢对象" value={`${likedUserIds.length}`} />
          <GlassStat label="Soul Match" value={`${soulMatchCount}`} />
          <GlassStat label="当前最佳匹配" value={bestMatch} />
        </div>
      </section>
    </div>
  );
}

const glassPanel: CSSProperties = {
  borderRadius: 26,
  background: 'rgba(255, 255, 255, 0.72)',
  border: '1px solid rgba(255, 255, 255, 0.86)',
  backdropFilter: 'blur(18px)',
  boxShadow: '0 20px 58px rgba(12, 30, 56, 0.08)',
};

const styles: Record<string, CSSProperties> = {
  page: {
    position: 'relative',
    minHeight: '100vh',
    width: '100%',
    maxWidth: 1280,
    margin: '0 auto',
    padding: 'clamp(18px, 4vw, 44px) clamp(16px, 4vw, 40px) 80px',
    display: 'grid',
    gap: 42,
    color: '#0f172a',
  },
  progressRail: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: 3,
    background: 'rgba(203, 213, 225, 0.35)',
    zIndex: 40,
  },
  progressLine: {
    width: '100%',
    height: '100%',
    transform: 'scaleX(0)',
    background: 'linear-gradient(90deg, #f97316 0%, #fb923c 100%)',
  },
  orbOne: {
    position: 'fixed',
    top: -120,
    left: -80,
    width: 380,
    height: 380,
    borderRadius: 999,
    background: 'radial-gradient(circle, rgba(255, 214, 193, 0.82) 0%, rgba(255,255,255,0) 72%)',
    pointerEvents: 'none',
    zIndex: -2,
  },
  orbTwo: {
    position: 'fixed',
    right: -120,
    top: '26%',
    width: 460,
    height: 460,
    borderRadius: 999,
    background: 'radial-gradient(circle, rgba(198, 226, 255, 0.62) 0%, rgba(255,255,255,0) 74%)',
    pointerEvents: 'none',
    zIndex: -2,
  },
  pointerOrb: {
    position: 'fixed',
    top: '50%',
    left: '50%',
    width: 140,
    height: 140,
    marginTop: -70,
    marginLeft: -70,
    borderRadius: 999,
    background: 'radial-gradient(circle, rgba(255, 243, 232, 0.65) 0%, rgba(255,255,255,0) 68%)',
    filter: 'blur(0.4px)',
    pointerEvents: 'none',
    zIndex: -1,
  },
  header: {
    ...glassPanel,
    minHeight: '72vh',
    padding: 'clamp(36px, 8vw, 90px) clamp(24px, 7vw, 80px)',
    display: 'grid',
    alignContent: 'center',
    gap: 18,
  },
  logoBadge: {
    display: 'inline-flex',
    width: 'fit-content',
    borderRadius: 999,
    padding: '8px 14px',
    border: '1px solid rgba(148, 163, 184, 0.35)',
    background: 'rgba(255, 255, 255, 0.9)',
    color: '#334155',
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: 0.2,
  },
  heroTitle: {
    margin: 0,
    fontFamily: "'Sora', 'Manrope', sans-serif",
    fontSize: 'clamp(38px, 5vw, 66px)',
    lineHeight: 1.12,
    letterSpacing: '-0.03em',
    maxWidth: 740,
  },
  heroDesc: {
    margin: 0,
    maxWidth: 620,
    fontSize: 17,
    lineHeight: 1.8,
    color: '#334155',
  },
  heroActions: {
    marginTop: 8,
    display: 'flex',
    flexWrap: 'wrap',
    gap: 12,
  },
  primaryAction: {
    border: 'none',
    borderRadius: 14,
    padding: '12px 18px',
    background: '#f97316',
    color: '#ffffff',
    fontWeight: 700,
    fontSize: 14,
    cursor: 'pointer',
    boxShadow: '0 14px 30px rgba(249, 115, 22, 0.35)',
  },
  ghostAction: {
    border: '1px solid rgba(148, 163, 184, 0.45)',
    borderRadius: 14,
    padding: '12px 18px',
    background: 'rgba(255, 255, 255, 0.8)',
    color: '#1e293b',
    fontWeight: 700,
    fontSize: 14,
    cursor: 'pointer',
  },
  interactionSection: {
    ...glassPanel,
    padding: 'clamp(22px, 4vw, 42px) clamp(18px, 4vw, 40px)',
    display: 'grid',
    gap: 24,
  },
  sectionHeader: {
    display: 'grid',
    gap: 8,
  },
  sectionLabel: {
    margin: 0,
    textTransform: 'uppercase',
    letterSpacing: '0.12em',
    color: '#64748b',
    fontSize: 11,
    fontWeight: 700,
  },
  sectionTitle: {
    margin: 0,
    fontFamily: "'Sora', 'Manrope', sans-serif",
    fontSize: 'clamp(28px, 4vw, 40px)',
    letterSpacing: '-0.02em',
  },
  commandPanel: {
    display: 'grid',
    gap: 16,
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
  },
  modeBlock: {
    borderRadius: 18,
    padding: 18,
    border: '1px solid rgba(203, 213, 225, 0.7)',
    background: 'rgba(255, 255, 255, 0.86)',
    display: 'grid',
    gap: 10,
    alignContent: 'start',
  },
  modeLabel: {
    margin: 0,
    color: '#475569',
    fontSize: 13,
    fontWeight: 700,
  },
  modeControl: {
    display: 'flex',
    gap: 8,
  },
  modeInput: {
    width: 100,
    borderRadius: 12,
    border: '1px solid rgba(148, 163, 184, 0.5)',
    background: '#ffffff',
    padding: '10px 12px',
    fontSize: 14,
    color: '#0f172a',
    outline: 'none',
  },
  modeButton: {
    border: 'none',
    borderRadius: 12,
    background: '#0f172a',
    color: '#ffffff',
    padding: '10px 14px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  modeHint: {
    margin: 0,
    color: '#64748b',
    lineHeight: 1.65,
    fontSize: 13,
  },
  profileCard: {
    borderRadius: 20,
    border: '1px solid rgba(226, 232, 240, 0.9)',
    background: 'rgba(255, 255, 255, 0.9)',
    padding: 20,
    display: 'grid',
    gap: 14,
  },
  profileTop: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 12,
    alignItems: 'baseline',
  },
  profileName: {
    margin: 0,
    fontSize: 28,
    fontWeight: 800,
    letterSpacing: '-0.02em',
  },
  profileMeta: {
    color: '#64748b',
    fontSize: 13,
    fontWeight: 700,
  },
  profileBio: {
    margin: 0,
    color: '#334155',
    lineHeight: 1.8,
  },
  tagRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    borderRadius: 999,
    padding: '6px 10px',
    background: '#f1f5f9',
    color: '#334155',
    fontWeight: 700,
    fontSize: 12,
  },
  profileActions: {
    display: 'flex',
    gap: 10,
    marginTop: 4,
  },
  passButton: {
    flex: 1,
    borderRadius: 12,
    border: '1px solid rgba(100, 116, 139, 0.45)',
    background: '#ffffff',
    color: '#334155',
    fontWeight: 700,
    padding: '11px 12px',
    cursor: 'pointer',
  },
  likeButton: {
    flex: 1,
    borderRadius: 12,
    border: 'none',
    background: '#f97316',
    color: '#ffffff',
    fontWeight: 700,
    padding: '11px 12px',
    cursor: 'pointer',
  },
  questionPanel: {
    borderRadius: 16,
    border: '1px solid rgba(251, 146, 60, 0.35)',
    background: 'rgba(255, 247, 237, 0.9)',
    padding: 16,
    display: 'grid',
    gap: 10,
  },
  questionTag: {
    margin: 0,
    color: '#c2410c',
    fontWeight: 800,
    fontSize: 12,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
  },
  questionTitle: {
    margin: 0,
    color: '#7c2d12',
    fontSize: 18,
    fontWeight: 700,
  },
  questionOptions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    borderRadius: 999,
    border: '1px solid rgba(251, 146, 60, 0.45)',
    background: '#ffffff',
    padding: '8px 12px',
    color: '#9a3412',
    fontWeight: 700,
    cursor: 'pointer',
  },
  thoughtInput: {
    borderRadius: 12,
    border: '1px solid rgba(251, 146, 60, 0.35)',
    padding: '10px 12px',
    background: 'rgba(255, 255, 255, 0.8)',
    color: '#7c2d12',
    outline: 'none',
  },
  recommendSection: {
    ...glassPanel,
    padding: 'clamp(22px, 4vw, 42px) clamp(18px, 4vw, 40px)',
    display: 'grid',
    gap: 18,
  },
  grid: {
    display: 'grid',
    gap: 14,
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  },
  gridCard: {
    borderRadius: 16,
    border: '1px solid rgba(203, 213, 225, 0.62)',
    background: 'rgba(255, 255, 255, 0.88)',
    padding: 16,
    display: 'grid',
    gap: 8,
  },
  gridName: {
    margin: 0,
    fontSize: 20,
    fontWeight: 800,
    letterSpacing: '-0.02em',
  },
  gridMeta: {
    margin: 0,
    color: '#64748b',
    fontSize: 12,
    fontWeight: 700,
  },
  gridBio: {
    margin: 0,
    color: '#475569',
    lineHeight: 1.65,
    fontSize: 14,
  },
  metricsSection: {
    ...glassPanel,
    padding: 'clamp(22px, 4vw, 42px) clamp(18px, 4vw, 40px)',
    display: 'grid',
    gap: 16,
  },
  statGrid: {
    display: 'grid',
    gap: 14,
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  },
  statCard: {
    borderRadius: 14,
    border: '1px solid rgba(203, 213, 225, 0.64)',
    background: 'rgba(255, 255, 255, 0.9)',
    padding: '14px 16px',
    display: 'grid',
    gap: 4,
  },
  statLabel: {
    margin: 0,
    color: '#64748b',
    fontSize: 12,
    fontWeight: 700,
  },
  statValue: {
    margin: 0,
    color: '#0f172a',
    fontFamily: "'Sora', 'Manrope', sans-serif",
    fontSize: 28,
    fontWeight: 800,
    letterSpacing: '-0.03em',
  },
  dialogOverlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.28)',
    backdropFilter: 'blur(4px)',
    zIndex: 80,
  },
  dialogContent: {
    position: 'fixed',
    left: '50%',
    top: '50%',
    transform: 'translate(-50%, -50%)',
    width: 'min(560px, calc(100vw - 32px))',
    borderRadius: 20,
    border: '1px solid rgba(255, 255, 255, 0.9)',
    background: 'rgba(255, 255, 255, 0.95)',
    boxShadow: '0 28px 70px rgba(15, 23, 42, 0.2)',
    padding: 24,
    display: 'grid',
    gap: 12,
    zIndex: 90,
  },
  dialogTitle: {
    margin: 0,
    fontFamily: "'Sora', 'Manrope', sans-serif",
    fontSize: 24,
    fontWeight: 800,
    letterSpacing: '-0.02em',
  },
  dialogDesc: {
    margin: 0,
    color: '#475569',
    lineHeight: 1.75,
  },
  dialogList: {
    display: 'grid',
    gap: 8,
    marginTop: 2,
  },
  dialogItem: {
    margin: 0,
    color: '#1e293b',
    fontWeight: 600,
    fontSize: 14,
  },
  dialogClose: {
    marginTop: 4,
    justifySelf: 'start',
    border: 'none',
    borderRadius: 12,
    background: '#0f172a',
    color: '#ffffff',
    fontWeight: 700,
    padding: '10px 14px',
    cursor: 'pointer',
  },
  emptyPage: {
    minHeight: '100vh',
    display: 'grid',
    placeItems: 'center',
  },
  emptyText: {
    color: '#334155',
    fontWeight: 700,
  },
};
