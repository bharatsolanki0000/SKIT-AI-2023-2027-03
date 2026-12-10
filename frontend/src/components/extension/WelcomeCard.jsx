import React from 'react';


/**
 * Card One: Welcome to CAMBER
 * Leftmost card welcoming the student into their study space.
 */
export default function WelcomeCard() {
  return (
    <article className="launch-card card-welcome" aria-labelledby="welcome-card-heading">
      {/* Top Header with CAMBER Leaf Logo */}
      <div className="card-top-bar">
        <CamberLeafBadge />
      </div>

      {/* Main Content */}
      <div className="card-body-content">
        {/* Main Heading with Hand-drawn Underline */}
        <div className="card-heading-group">
          <h2 id="welcome-card-heading" className="card-title">
            Let's get your<br />study space ready!
          </h2>
          <div className="handdrawn-underline" aria-hidden="true">
            <svg width="112" height="8" viewBox="0 0 112 8" fill="none">
              <path
                d="M2 5.2 C28 2.2, 68 5.8, 110 3.4"
                stroke="#EAB443"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Supporting Explanation */}
        <p className="card-subtext">
          CAMBER works alongside your study material
          to understand your learning experience
          and offer support when you need it.
        </p>

        {/* Lower Visual Area: Illustrated Camber holding green book + stacked books + handwritten note */}
        <div className="welcome-mascot-stage">
          <span className="sr-only">Your learning buddy always!</span>
          <div className="mascot-figure-wrapper">
            <img
              src={card1MascotImg}
              alt="Camber squirrel mascot holding a green study book happily"
              className="camber-reading-figure"
            />
          </div>
        </div>
      </div>
    </article>
  );
}
