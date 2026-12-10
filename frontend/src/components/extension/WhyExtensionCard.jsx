import React from 'react';
import { CamberLeafBadge } from './WelcomeCard';
import iconMascotBulbImg from './assets/icon-mascot-bulb.png';

/**
 * Card Two: Why do I need the extension?
 * Center card explaining the 3 core benefits with illustrated step boxes.
 */
export default function WhyExtensionCard() {
  return (
    <article className="launch-card card-why-extension" aria-labelledby="why-card-heading">
      {/* Top Header */}
      <div className="card-top-bar">
        <CamberLeafBadge />
      </div>

      {/* Main Content */}
      <div className="card-body-content">
        {/* Main Heading with Hand-drawn Underline */}
        <div className="card-heading-group">
          <h2 id="why-card-heading" className="card-title">
            Why do I need<br />the extension?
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

        {/* Supporting Intro */}
        <p className="card-subtext card-subtext-intro">
          The CAMBER Chrome Extension helps us:
        </p>

        {/* 3 Vertically Stacked Informational Boxes */}
        <div className="benefits-stack">
          {/* Box 1: Identify study material */}
          <div className="benefit-box">
            <div className="benefit-badge-num" aria-hidden="true">1</div>
            <div className="benefit-artwork-halo" aria-hidden="true">
              <svg width="50" height="50" viewBox="0 0 54 54" fill="none">
                {/* Outer Paper */}
                <rect x="11" y="8" width="26" height="34" rx="3.5" fill="#FFFDF8" stroke="#D5A664" strokeWidth="1.5" />
                {/* Red PDF Inner Sheet */}
                <path d="M16 14 H28 L32 18 V36 H16 V14 Z" fill="#EB604E" />
                <path d="M28 14 V18 H32 L28 14 Z" fill="#C44131" />
                {/* Acrobat-like white swirl glyph */}
                <path
                  d="M23.5 21 C24.5 21 24.8 23.5 23.2 26.2 C21.8 28.6 20 30.8 21 31.4 C21.9 31.9 23.6 29.8 26.2 28.4 C28 27.4 29.2 28.2 28.6 29.1 C28 30 26.2 29.3 24.4 27.3 C23 25.7 22.4 21 23.5 21 Z"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Teal Magnifying Glass */}
                <circle cx="34.5" cy="35.5" r="7.5" fill="#FFFFFF" fillOpacity="0.88" stroke="#4D788E" strokeWidth="2.6" />
                <circle cx="34.5" cy="35.5" r="5" stroke="#85AFC4" strokeWidth="1" />
                <line x1="40" y1="41" x2="46.5" y2="47.5" stroke="#4D788E" strokeWidth="3.2" strokeLinecap="round" />
              </svg>
            </div>
            <div className="benefit-content">
              <h3 className="benefit-heading">
                Identify your study<br />material
              </h3>
              <p className="benefit-desc">
                Detects whether you're reading a PDF in Chrome.
              </p>
            </div>
          </div>

          {/* Box 2: Support study session */}
          <div className="benefit-box">
            <div className="benefit-badge-num" aria-hidden="true">2</div>
            <div className="benefit-artwork-halo" aria-hidden="true">
              <svg width="52" height="52" viewBox="0 0 54 54" fill="none">
                {/* Document card peeking behind laptop */}
                <rect x="13" y="9" width="28" height="18" rx="2.5" fill="#FDF3D4" stroke="#E0BE74" strokeWidth="1.3" />
                <line x1="17" y1="14" x2="34" y2="14" stroke="#E0BE74" strokeWidth="1.4" strokeLinecap="round" />
                <line x1="17" y1="18" x2="31" y2="18" stroke="#E0BE74" strokeWidth="1.4" strokeLinecap="round" />
                {/* Laptop Screen Frame */}
                <rect x="10" y="19" width="34" height="21" rx="2.5" fill="#5D8AA8" stroke="#3F6680" strokeWidth="1.3" />
                <rect x="12.5" y="21.5" width="29" height="16" rx="1.2" fill="#FFFFFF" />
                {/* Leaf sprig on laptop screen */}
                <path d="M27 33.5 C28 29 31 26.5 33.5 25.5 C33 29.5 30.5 32 27 33.5 Z" fill="#6F9A75" stroke="#4F7756" strokeWidth="0.9" />
                <path d="M27 33.5 C25.5 30 23 28 20.5 27.5 C21.5 31 24 32.8 27 33.5 Z" fill="#8FB58D" stroke="#4F7756" strokeWidth="0.9" />
                <path d="M27 35 L27 31.5" stroke="#4F7756" strokeWidth="1.1" strokeLinecap="round" />
                {/* Laptop Base */}
                <path d="M6 40 H48 L45.5 43.5 C45 44.2 44 44.5 43 44.5 H11 C10 44.5 9 44.2 8.5 43.5 L6 40 Z" fill="#9BBFD7" stroke="#537A96" strokeWidth="1.2" />
                <rect x="23" y="40.8" width="8" height="1.5" rx="0.7" fill="#537A96" />
              </svg>
            </div>
            <div className="benefit-content">
              <h3 className="benefit-heading">
                Support your<br />study session
              </h3>
              <p className="benefit-desc">
                Reads the content (like text, captions or key points) to understand what you're learning.
              </p>
            </div>
          </div>

          {/* Box 3: Personalized learning assistance */}
          <div className="benefit-box">
            <div className="benefit-badge-num" aria-hidden="true">3</div>
            <div className="benefit-artwork-mascot" aria-hidden="true">
              <img
                src={iconMascotBulbImg}
                alt="Camber mascot with glowing lightbulb"
                className="benefit-mascot-crop-img"
              />
            </div>
            <div className="benefit-content">
              <h3 className="benefit-heading">
                Provide personalized<br />learning assistance
              </h3>
              <p className="benefit-desc">
                Offers explanations, quizzes, breaks and motivation based on your learning state.
              </p>
            </div>
          </div>
        </div>

        {/* Decorative corner sprout */}
        <div className="benefit-corner-plant" aria-hidden="true">
          <svg width="36" height="30" viewBox="0 0 36 30" fill="none">
            <path d="M19 26 C21 18 27 12 31 9 C30 16 25 22 19 26 Z" fill="#6E9A75" stroke="#4F7756" strokeWidth="1" />
            <path d="M19 26 C16 19 10 15 6 14 C8 20 13 24 19 26 Z" fill="#8FB58D" stroke="#4F7756" strokeWidth="1" />
            <path d="M19 28 L19 20" stroke="#4F7756" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </article>
  );
}
