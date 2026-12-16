import React, { useEffect, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, CircleHelp, Clock3, Lightbulb,
  LockKeyhole, RotateCcw, Sparkles, X,
} from 'lucide-react';
import { AdSpace } from './Modals.jsx';

function PuzzleVisual({ items }) {
  return (
    <div className={`puzzle-visual puzzle-visual-${items.length > 5 ? 'wide' : 'regular'}`} aria-label="Puzzle pattern">
      {items.map((item, index) => (
        <React.Fragment key={`${item}-${index}`}>
          <span className={`puzzle-token ${item === '?' ? 'puzzle-token-question' : ''} ${index === items.length - 1 ? 'puzzle-token-last' : ''}`}>
            {item === '?' ? <Sparkles size={20} /> : item}
          </span>
          {index < items.length - 1 && <span className="puzzle-token-divider">{items.length > 5 ? '·' : '→'}</span>}
        </React.Fragment>
      ))}
    </div>
  );
}

export function GameOverlay({ level, puzzle, alreadyComplete, hintShown, onExit, onSolved, onNext, onRequestHint }) {
  const [selected, setSelected] = useState(null);
  const [answerState, setAnswerState] = useState(null);
  const [wasAlreadyComplete] = useState(alreadyComplete);
  const [showHint, setShowHint] = useState(hintShown);

  useEffect(() => setShowHint(hintShown), [hintShown]);

  function selectAnswer(answer) {
    if (answerState) return;
    setSelected(answer);
    if (answer === puzzle.answer) {
      setAnswerState('correct');
      onSolved(level);
    } else {
      setAnswerState('wrong');
    }
  }

  function handleHint() {
    if (hintShown) setShowHint(true);
    else onRequestHint();
  }

  const progress = Math.round((level / 50) * 100);

  return (
    <div className="game-overlay" role="dialog" aria-modal="true" aria-label={`Puzzle level ${level}`}>
      <div className="game-shell">
        <header className="game-topbar">
          <button className="game-back-button" onClick={onExit}><ArrowLeft size={17} /><span>Back to your path</span></button>
          <div className="game-topbar-center"><span className="game-brand-dot"><Sparkles size={14} /></span><strong>mindmint</strong><span className="game-topbar-separator">/</span><span>Puzzle club</span></div>
          <button className="game-close-button" onClick={onExit} aria-label="Close puzzle"><X size={19} /></button>
        </header>
        <div className="game-progress-line"><span style={{ width: `${progress}%` }} /></div>

        <main className="game-content">
          <div className="game-level-line">
            <span className="game-level-tag">LEVEL {String(level).padStart(2, '0')} <i /> 50</span>
            <span className="game-category-tag">{puzzle.category}</span>
            <span className={`game-difficulty-tag game-difficulty-${puzzle.difficulty.toLowerCase()}`}><span />{puzzle.difficulty}</span>
          </div>

          {answerState === 'correct' ? (
            <section className="game-result-card game-result-correct">
              <div className="result-celebration"><span className="result-celebration-ring"><Check size={32} strokeWidth={2.8} /></span><span className="result-star result-star-a">✦</span><span className="result-star result-star-b">✧</span></div>
              <span className="eyebrow-label">THAT LITTLE SPARK? ALL YOU.</span>
              <h1>Brilliant thinking.</h1>
              <p>You cracked <strong>level {String(level).padStart(2, '0')}</strong>. The answer was <strong>{puzzle.answer}</strong>.</p>
              <div className="result-reward-chip"><Sparkles size={15} />{wasAlreadyComplete ? 'Puzzle replayed · no extra coins' : '+25 Mint coins added'}</div>
              <AdSpace variant="completion" />
              <button className="button button-dark result-continue-button" onClick={onNext}>{level === 50 ? 'Finish chapter one' : 'On to the next one'} <ArrowRight size={17} /></button>
              <button className="game-small-link" onClick={onExit}>Take a little break</button>
            </section>
          ) : (
            <>
              <div className="game-prompt-wrap">
                <span className="game-prompt-icon"><Sparkles size={18} /></span>
                <h1>{puzzle.prompt}</h1>
                <p>Take your time. A good guess is just a thought with confidence.</p>
              </div>
              <PuzzleVisual items={puzzle.visual} />

              <div className="answer-section">
                <div className="answer-heading"><span>CHOOSE YOUR ANSWER</span><span><Clock3 size={14} /> No timer · think it through</span></div>
                <div className="answer-grid">
                  {puzzle.choices.map((answer, index) => {
                    const selectedCorrect = answerState === 'correct' && answer === puzzle.answer;
                    const selectedWrong = answerState === 'wrong' && selected === answer;
                    return (
                      <button
                        className={`answer-option ${selectedCorrect ? 'answer-option-correct' : ''} ${selectedWrong ? 'answer-option-wrong' : ''}`}
                        key={`${answer}-${index}`}
                        onClick={() => selectAnswer(answer)}
                        disabled={Boolean(answerState)}
                      >
                        <span className="answer-option-letter">{String.fromCharCode(65 + index)}</span>
                        <span>{answer}</span>
                        {selectedCorrect && <CheckCircle2 size={18} className="answer-option-result" />}
                      </button>
                    );
                  })}
                </div>
                {answerState === 'wrong' && (
                  <div className="wrong-answer-note"><span><CircleHelp size={16} /> Not quite — give that one another look.</span><button onClick={() => { setSelected(null); setAnswerState(null); }}><RotateCcw size={14} /> Try again</button></div>
                )}
                {answerState !== 'wrong' && (
                  <div className="hint-row">
                    {showHint ? <div className="hint-revealed"><Lightbulb size={16} /><span><strong>A little nudge:</strong> {puzzle.hint}</span></div> : <button className="hint-button" onClick={handleHint}><span className="hint-button-icon"><Lightbulb size={15} /></span><span>Need a hint?</span><span className="hint-ad-tag">WATCH AD</span></button>}
                    <span className="game-fair-play"><LockKeyhole size={12} /> One ad unlocks one clue</span>
                  </div>
                )}
              </div>
            </>
          )}
        </main>
        <footer className="game-footer"><span><Sparkles size={14} /> Stay curious. Stay minty.</span><span>{level} <i /> 50</span></footer>
      </div>
    </div>
  );
}
