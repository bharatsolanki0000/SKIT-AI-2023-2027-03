import React, { useEffect } from 'react';
import WelcomeCard from './WelcomeCard';
import WhyExtensionCard from './WhyExtensionCard';
import SetupConnectCard from './SetupConnectCard';
import './ExtensionLaunch.css';

/**
 * ExtensionLaunchPage Component
 * Study Launch & Chrome Extension Setup Page for CAMBER.
 * Presents the 3-panel illustrated storybook instruction booklet layout.
 */
export default function ExtensionLaunchPage({ onNavigate }) {
  // Ensure window scrolls smoothly to top on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleBrandClick = () => {
    if (onNavigate) {
      onNavigate('/dashboard');
    } else {
      window.history.pushState({}, '', '/dashboard');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  return (
    <div className="camber-extension-launch-page">
      {/* Top Page Header */}
      <header className="launch-page-header">
        {/* Top-Left: CAMBER Wordmark with Paw Symbol */}
        <div className="header-brand-wrap">
          <button
            type="button"
            className="header-brand-btn"
            onClick={handleBrandClick}
            title="Return to CAMBER Dashboard"
            aria-label="CAMBER Dashboard Home"
          >
            <span className="brand-wordmark">CAMBER</span>
            <span className="brand-paw-icon" aria-hidden="true">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor">
                <ellipse cx="6.2" cy="8.2" rx="1.9" ry="2.5" transform="rotate(-18 6.2 8.2)" />
                <ellipse cx="10.2" cy="5.5" rx="1.9" ry="2.5" transform="rotate(-5 10.2 5.5)" />
                <ellipse cx="14.6" cy="5.8" rx="1.9" ry="2.5" transform="rotate(8 14.6 5.8)" />
                <ellipse cx="18.2" cy="8.8" rx="1.8" ry="2.4" transform="rotate(22 18.2 8.8)" />
                <path d="M12.2 10.2c-3.3 0-5.6 2.3-5.6 5.3 0 2.3 1.7 3.8 5.6 3.8s5.6-1.5 5.6-3.8c0-3-2.3-5.3-5.6-5.3z" />
              </svg>
            </span>
          </button>
        </div>

        {/* Top-Right: Handwritten Motivational Message */}
        <div className="header-handwritten-note" aria-hidden="true">
          <div className="handwritten-lines">
            <span className="hw-line">Small steps</span>
            <span className="hw-line">Big progress</span>
          </div>
          <div className="handwritten-icons">

            <svg width="14" height="14" viewBox="0 0 24 24" fill="#D99457" className="hw-heart-svg">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <svg width="20" height="18" viewBox="0 0 24 22" fill="none" className="hw-leaf-svg">
              <path d="M12 19 C13 11 18 6 22 4 C21 11 17 16 12 19 Z" fill="#81A684" stroke="#537857" strokeWidth="1.2" />
              <path d="M12 19 C10 13 6 9 2 8 C4 14 8 17 12 19 Z" fill="#9EBE99" stroke="#537857" strokeWidth="1.2" />
              <path d="M12 20 L12 15" stroke="#537857" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </header>

      {/* Main Three-Panel Instruction Booklet Cards Stage */}
      <main className="launch-cards-container" aria-label="CAMBER Extension Setup Guide">
        {/* Card 1: Welcome to CAMBER */}
        <WelcomeCard />

        {/* Card 2: Why do I need the extension? */}
        <WhyExtensionCard />

        {/* Card 3: Install & Connect your Extension */}
        <SetupConnectCard
          onNavigate={onNavigate}
          onStartStudySession={() => {
            if (onNavigate) {
              onNavigate('/dashboard');
            }
          }}
        />
      </main>
    </div>
  );
}
