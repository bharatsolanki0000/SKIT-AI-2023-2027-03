import React, { useState } from 'react';
import { CamberLeafBadge } from './WelcomeCard';
import bannerMascotImg from './assets/banner-mascot.png';
import {
  extensionLaunchService,
  EXTENSION_STATUS,
} from './extensionLaunchService';

/**
 * Card Three: Install & Connect your Extension
 * Rightmost card with interactive extension setup, status checking, and Start Studying banner.
 */
export default function SetupConnectCard({ onNavigate, onStartStudySession }) {
  const [connectionStatus, setConnectionStatus] = useState(
    EXTENSION_STATUS.NOT_CONNECTED
  );
  const [statusFeedbackMessage, setStatusFeedbackMessage] = useState('');
  const [bannerFeedbackMessage, setBannerFeedbackMessage] = useState('');

  // 1. Add to Chrome Button Action
  const handleAddToChrome = () => {
    setStatusFeedbackMessage('');
    setBannerFeedbackMessage('');
    const result = extensionLaunchService.openInstallUrl();
    if (!result.success) {
      setStatusFeedbackMessage(result.message);
    }
  };

  // 2. Check Connection Action (Truthful check)
  const handleCheckConnection = async () => {
    setStatusFeedbackMessage('');
    setBannerFeedbackMessage('');
    setConnectionStatus(EXTENSION_STATUS.CHECKING);

    const status = await extensionLaunchService.checkConnection();
    setConnectionStatus(status);

    if (status === EXTENSION_STATUS.CONNECTED) {
      setStatusFeedbackMessage("You're all set! Let's get studying! ♡");
    } else {
      setStatusFeedbackMessage(
        "Extension not detected yet. Open the extension in Chrome and try checking again. 🐾"
      );
    }
  };

  // 3. Start Studying Banner Action
  const handleStartStudying = () => {
    if (connectionStatus === EXTENSION_STATUS.CONNECTED) {
      setBannerFeedbackMessage("You're all set! Starting your study session... ♡");
      if (onStartStudySession) {
        onStartStudySession();
      } else if (onNavigate) {
        setTimeout(() => {
          onNavigate('/dashboard');
        }, 600);
      }
    } else {
      setBannerFeedbackMessage(
        "Almost there! Let's connect your CAMBER extension first. ♡"
      );
    }
  };

  return (
    <article className="launch-card card-setup-connect" aria-labelledby="setup-card-heading">
      {/* Top Header with Brand and Handwritten Note */}
      <div className="card-top-bar card-top-bar-split">
        <CamberLeafBadge />

        {/* Upper-Right Handwritten Encouragement */}
        <div className="steps-away-handwritten" aria-hidden="true">
          <div className="steps-away-lines">
            <span className="steps-away-line">You're just</span>
            <span className="steps-away-line steps-away-indent">a few steps away!</span>
          </div>
          <div className="steps-away-decor-icons">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="#D99457">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <svg width="16" height="14" viewBox="0 0 24 22" fill="none">
              <path d="M12 19 C13 11 18 6 22 4 C21 11 17 16 12 19 Z" fill="#81A684" stroke="#537857" strokeWidth="1.2" />
              <path d="M12 19 C10 13 6 9 2 8 C4 14 8 17 12 19 Z" fill="#9EBE99" stroke="#537857" strokeWidth="1.2" />
            </svg>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="card-body-content">
        {/* Main Heading with Hand-drawn Underline */}
        <div className="card-heading-group">
          <h2 id="setup-card-heading" className="card-title">
            Install & Connect<br />your Extension
          </h2>
          <div className="handdrawn-underline" aria-hidden="true">
            <svg width="108" height="8" viewBox="0 0 108 8" fill="none">
              <path
                d="M2 5.2 C28 2.2, 66 5.8, 106 3.4"
                stroke="#EAB443"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Global Feedback Banner if present */}
        {statusFeedbackMessage && (
          <div className="extension-friendly-alert" role="status" aria-live="polite">
            <span className="alert-paw" aria-hidden="true">🐾</span>
            <span>{statusFeedbackMessage}</span>
          </div>
        )}

        {/* Unified Setup Steps 1 & 2 Card */}
        <div className="setup-steps-panel">
          {/* AREA 1: Install the Chrome Extension */}
          <section className="setup-step-row area-install" aria-label="Step 1: Install Chrome Extension">
            <div className="setup-box-left">
              <div className="step-circle-badge" aria-hidden="true">1</div>
              <div className="step-text-wrap">
                <h3 className="setup-step-heading">Install the Chrome Extension</h3>
                <p className="setup-step-desc">
                  Click on the button below to add CAMBER to your Chrome browser.
                </p>
              </div>
            </div>

            <div className="setup-install-right">
              {/* Google Chrome Logo stacked above button */}
              <div className="chrome-logo-wrapper" title="Google Chrome" aria-hidden="true">
                <svg width="32" height="32" viewBox="0 0 48 48" fill="none">
                  <circle cx="24" cy="24" r="20" fill="#FBBC05" />
                  <path d="M24 4 A20 20 0 0 1 41.3 14 H24 L15.3 29 L6.7 14 A20 20 0 0 1 24 4 Z" fill="#EA4335" />
                  <path d="M6.7 14 A20 20 0 0 0 24 44 L32.7 29 L24 24 L15.3 29 L6.7 14 Z" fill="#34A853" />
                  <circle cx="24" cy="24" r="9.5" fill="#FFFFFF" />
                  <circle cx="24" cy="24" r="7.5" fill="#4285F4" />
                </svg>
              </div>

              {/* Add to Chrome Button */}
              <button
                type="button"
                className="btn-add-to-chrome"
                onClick={handleAddToChrome}
                aria-label="Add CAMBER Extension to Google Chrome"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                  <path d="M20.5 11H19V7c0-1.1-.9-2-2-2h-4V3.5a2.5 2.5 0 0 0-5 0V5H4c-1.1 0-1.99.9-1.99 2v3.8H3.5a2.5 2.5 0 0 1 0 5H2V20c0 1.1.9 2 2 2h3.8v-1.5a2.5 2.5 0 0 1 5 0V22H17c1.1 0 2-.9 2-2v-4h1.5a2.5 2.5 0 0 0 0-5z" />
                </svg>
                <span className="btn-label">Add to Chrome</span>
              </button>
            </div>
          </section>

          <div className="setup-steps-divider" aria-hidden="true" />

          {/* AREA 2: Connect with CAMBER */}
          <section className="setup-step-row area-connect" aria-label="Step 2: Connect with CAMBER">
            <div className="setup-box-left">
              <div className="step-circle-badge" aria-hidden="true">2</div>
              <div className="step-text-wrap">
                <h3 className="setup-step-heading">Connect with CAMBER</h3>
                <p className="setup-step-desc">
                  Once installed, click on the extension icon and sign in with your CAMBER account.
                </p>
              </div>
            </div>

            <div className="setup-connect-right">
              {/* Mini Chrome Toolbar + Popup Replica matching reference */}
              <div className="mini-extension-showcase" role="region" aria-label="Extension Popup Status">
                {/* Tiny toolbar strip peeking behind */}
                <div className="mini-toolbar-strip" aria-hidden="true">
                  <span className="mini-toolbar-bar" />
                  <span className="mini-toolbar-puzzle">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="#5E9768">
                      <path d="M20.5 11H19V7c0-1.1-.9-2-2-2h-4V3.5a2.5 2.5 0 0 0-5 0V5H4c-1.1 0-1.99.9-1.99 2v3.8H3.5a2.5 2.5 0 0 1 0 5H2V20c0 1.1.9 2 2 2h3.8v-1.5a2.5 2.5 0 0 1 5 0V22H17c1.1 0 2-.9 2-2v-4h1.5a2.5 2.5 0 0 0 0-5z" />
                    </svg>
                  </span>
                </div>

                {/* Overlapping Popup Card */}
                <div className="mini-extension-popup-replica">
                  <div className="replica-brand">
                    <svg width="13" height="12" viewBox="0 0 24 22" fill="none" aria-hidden="true">
                      <path d="M11 18 C12 10 17 5 22 3 C21 10 17 15 11 18 Z" fill="#6E9A75" />
                      <path d="M11 18 C9 12 5 8 2 7 C4 13 7 16 11 18 Z" fill="#8FB58D" />
                    </svg>
                    <span className="replica-name">CAMBER</span>
                  </div>

                  <div className="replica-status-actions">
                    {connectionStatus === EXTENSION_STATUS.NOT_CONNECTED && (
                      <div className="replica-status-pill status-disconnected">
                        <span className="status-dot dot-gray" aria-hidden="true" />
                        <span>Not connected</span>
                      </div>
                    )}

                    {connectionStatus === EXTENSION_STATUS.CHECKING && (
                      <div className="replica-status-pill status-checking">
                        <span className="status-dot dot-amber" aria-hidden="true" />
                        <span>Connecting...</span>
                      </div>
                    )}

                    {connectionStatus === EXTENSION_STATUS.CONNECTED && (
                      <div className="replica-status-pill status-connected">
                        <span aria-hidden="true">✓</span>
                        <span>Connected</span>
                      </div>
                    )}

                    <button
                      type="button"
                      className="btn-check-connection"
                      onClick={handleCheckConnection}
                      title="Check connection with installed extension"
                      disabled={connectionStatus === EXTENSION_STATUS.CHECKING}
                    >
                      Check
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* AREA 3: Now, Open Your Study Material */}
        <section className="area-study-material" aria-label="Study Material Requirement">
          <h3 className="study-material-title">Now, open your study material</h3>

          <div className="study-material-three-cols">
            {/* Left: White PDF card with red document icon + "PDF only" inside */}
            <div className="material-col-left" aria-hidden="true">
              <div className="material-pdf-card">
                <svg width="24" height="28" viewBox="0 0 26 30" fill="none">
                  <path d="M2 3 C2 1.9 2.9 1 4 1 H17 L24 8 V27 C24 28.1 23.1 29 22 29 H4 C2.9 29 2 28.1 2 27 V3 Z" fill="#EC6553" />
                  <path d="M17 1 V8 H24 L17 1 Z" fill="#C44434" />
                  <path
                    d="M12.5 11 C13.5 11 13.8 13.5 12.2 16.5 C10.8 19 8.8 21.4 9.9 22 C10.8 22.5 12.8 20.2 15.6 18.8 C17.6 17.8 18.8 18.6 18.1 19.6 C17.5 20.5 15.5 19.7 13.5 17.6 C12 16 11.4 11 12.5 11 Z"
                    stroke="#FFFFFF"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
                <span className="pdf-only-badge">PDF only</span>
              </div>
            </div>

            {/* Centre: Instructions */}
            <div className="material-col-centre">
              <p className="material-instruction-text">
                For now, you can use a PDF. Open it in Google Chrome, keep it
                in your browser and hit Start Studying.
              </p>
            </div>

            {/* Right: Browser Window Illustration showing PDF in Chrome */}
            <div className="material-col-right" aria-hidden="true">
              <div className="browser-window-mini">
                <div className="browser-title-bar">
                  <div className="browser-dots-left">
                    <span className="browser-dot dot-blue" />
                    <span className="browser-dot dot-slate" />
                    <span className="browser-dot dot-slate" />
                  </div>
                  <svg width="11" height="11" viewBox="0 0 48 48" fill="none" className="browser-mini-chrome">
                    <circle cx="24" cy="24" r="20" fill="#FBBC05" />
                    <path d="M24 4 A20 20 0 0 1 41.3 14 H24 L15.3 29 L6.7 14 A20 20 0 0 1 24 4 Z" fill="#EA4335" />
                    <path d="M6.7 14 A20 20 0 0 0 24 44 L32.7 29 L24 24 L15.3 29 L6.7 14 Z" fill="#34A853" />
                    <circle cx="24" cy="24" r="9.5" fill="#FFFFFF" />
                    <circle cx="24" cy="24" r="7.5" fill="#4285F4" />
                  </svg>
                </div>
                <div className="browser-viewport-inner">
                  <div className="browser-pdf-preview">
                    <span className="bp-row short" />
                    <span className="bp-row" />
                    <span className="bp-row" />
                    <span className="bp-row half" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Banner Feedback if present */}
        {bannerFeedbackMessage && (
          <div className="banner-feedback-alert" role="status" aria-live="polite">
            {bannerFeedbackMessage}
          </div>
        )}

        {/* BOTTOM: Prominent Warm Butter-Yellow "Start studying..." Banner */}
        <div
          className="start-studying-banner"
          onClick={handleStartStudying}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleStartStudying();
            }
          }}
          aria-label="Start studying with CAMBER"
        >
          {/* Left: Cheerful Camber mascot with flower crown */}
          <div className="banner-mascot-left">
            <img
              src={bannerMascotImg}
              alt="Camber squirrel smiling cheerily"
              className="banner-mascot-img"
            />
          </div>

          {/* Right: Heading and Invitation */}
          <div className="banner-text-right">
            <h3 className="banner-heading">Start studying...</h3>
            <p className="banner-subtext">
              CAMBER has got your back! <span className="banner-heart" aria-hidden="true">♥</span>
            </p>
          </div>

          {/* Decorative Corner Leaves */}
          <div className="banner-decor-plants" aria-hidden="true">
            <svg width="36" height="28" viewBox="0 0 36 28" fill="none">
              <path d="M18 24 C20 16 26 10 30 8 C29 14 24 20 18 24 Z" fill="#6E9A75" stroke="#4F7756" strokeWidth="1" />
              <path d="M18 24 C15 17 9 14 5 13 C7 18 12 22 18 24 Z" fill="#8FB58D" stroke="#4F7756" strokeWidth="1" />
              <path d="M18 26 L18 18" stroke="#4F7756" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>
    </article>
  );
}
